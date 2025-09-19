import snowflake, { Connection, Pool } from "snowflake-sdk";
import fs from "fs";
import path from "path";

// Setup logging
const logFilePath = path.join(__dirname, "logs", "snowflake.log");
fs.mkdirSync(path.dirname(logFilePath), { recursive: true });

function log(message: string, level: "INFO" | "ERROR" = "INFO") {
  const timestamp = new Date().toLocaleString("en-SG", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  fs.appendFileSync(logFilePath, `[${timestamp}] ${level}: ${message}\n`);
}

// Lightweight metrics tracking
const metrics = {
  totalRequests: 0,
  staleConnections: 0,
  poolRefreshes: 0,
  activeConnections: 0,
};

// Connection and pool config
const connectionOptions = {
  account: process.env.SNOWFLAKE_ACCOUNT!,
  username: process.env.SNOWFLAKE_USERNAME!,
  password: process.env.SNOWFLAKE_PASSWORD!,
  warehouse: process.env.SNOWFLAKE_WAREHOUSE!,
  database: process.env.SNOWFLAKE_DATABASE!,
  schema: process.env.SNOWFLAKE_SCHEMA!,
  role: process.env.SNOWFLAKE_ROLE!,
  clientSessionKeepAlive: false,
};

const poolOptions = {
  max: 30,
  min: 0,
};

let snowflakePool: Pool<Connection> | null = null;

export async function initConnection(): Promise<Pool<Connection>> {
  if (!snowflakePool) {
    log("Creating Snowflake connection pool.");
    snowflakePool = snowflake.createPool(connectionOptions, poolOptions);
  }
  return snowflakePool;
}

async function refreshPool(): Promise<Pool<Connection>> {
  if (snowflakePool) {
    log("Refreshing Snowflake connection pool.");
    await snowflakePool.drain();
    await snowflakePool.clear();
  }
  snowflakePool = snowflake.createPool(connectionOptions, poolOptions);
  return snowflakePool;
}

async function isConnectionAlive(conn: Connection): Promise<boolean> {
  return new Promise((resolve) => {
    conn.execute({
      sqlText: "SELECT 1",
      complete: (err) => {
        resolve(!err);
      },
    });
  });
}

export async function callProcedure<T = any>(
  procName: string,
  binds: any[] = []
): Promise<T[]> {
  let pool = await initConnection();

  return new Promise<T[]>((resolve, reject) => {
    pool.use(async (conn: Connection) => {
      try {
        const isAlive = await isConnectionAlive(conn);
        if (!isAlive) {
          metrics.staleConnections++;
          log("Detected stale connection. Refreshing pool.", "ERROR");
          throw new Error("Stale connection");
        }

        await executeProcedure<T>(conn, procName, binds, resolve, reject);
      } catch (err) {
        log(`Connection stale or failed. Refreshing pool.`, "ERROR");
        pool = await refreshPool();
        pool.use(async (newConn: Connection) => {
          await executeProcedure<T>(newConn, procName, binds, resolve, reject);
        });
      }
    });
  });
}

async function executeProcedure<T>(
  conn: Connection,
  procName: string,
  binds: any[],
  resolve: (value: T[]) => void,
  reject: (reason?: any) => void
) {
  const placeholders = binds.map(() => "?").join(", ");
  const fullName = `${process.env.SNOWFLAKE_DATABASE!}.${process.env.SNOWFLAKE_SCHEMA!}.${procName}`;
  const sqlText = `CALL ${fullName}(${placeholders});`;

  log(`Executing: ${sqlText}`);
  log(`Binds: ${JSON.stringify(binds)}`);

  conn.execute({
    sqlText,
    binds,
    complete: (err, _stmt, rows) => {
      if (err) {
        log(`Procedure call failed: ${sqlText} - ${err.message}`, "ERROR");
        reject(err);
      } else {
        log(`Procedure call succeeded: ${sqlText}`);
        resolve(rows as T[]);
      }
    },
  });
}