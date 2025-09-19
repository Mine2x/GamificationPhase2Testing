import csv
import os
import re
import sys
import snowflake.connector
from typing import List

def load_env():
    env_path = os.path.join(os.path.dirname(__file__), '.env')
    if os.path.exists(env_path):
        with open(env_path, 'r') as f:
            for line in f:
                if '=' in line and not line.startswith('#'):
                    key, value = line.strip().split('=', 1)
                    os.environ[key] = value


def get_table_types(connection, table_name: str, schema: str = None, database: str = None) -> List[str]:
    """Fetch column types from Snowflake table schema"""
    cursor = connection.cursor()
    
    # Build the query with optional database/schema qualification
    where_clause = f"UPPER(table_name) = UPPER('{table_name}')"
    if schema:
        where_clause += f" AND UPPER(table_schema) = UPPER('{schema}')"
    if database:
        where_clause += f" AND UPPER(table_catalog) = UPPER('{database}')"
    
    query = f"""
    WITH col_defs AS (
      SELECT
        ordinal_position,
        column_name,
        CASE
          WHEN data_type IN ('VARCHAR','CHAR') 
            THEN data_type || '(' || CHARACTER_MAXIMUM_LENGTH || ')'
          WHEN data_type LIKE 'TIMESTAMP%' 
            THEN data_type || '(' || DATETIME_PRECISION || ')'
          ELSE data_type
        END AS column_type
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE {where_clause}
    )
    SELECT
      LISTAGG(column_name, ',') 
        WITHIN GROUP (ORDER BY ordinal_position) AS all_columns,
      LISTAGG(column_type, ',') 
        WITHIN GROUP (ORDER BY ordinal_position) AS all_column_types
    FROM col_defs;
    """
    
    cursor.execute(query)
    result = cursor.fetchone()
    cursor.close()
    
    if result and result[0]:
        columns = result[0].split(',')
        types = result[1].split(',')
        return columns, types
    else:
        raise ValueError(f"Table '{table_name}' not found or has no columns")


def get_table_data(connection, table_name: str, where_clause: str = None) -> tuple:
    """Fetch all data from Snowflake table"""
    cursor = connection.cursor()
    
    query = f"SELECT * FROM {table_name}"
    if where_clause:
        query += f" WHERE {where_clause}"
    
    cursor.execute(query)
    rows = cursor.fetchall()
    cursor.close()
    
    return rows


def format_value(val, col_type: str = None) -> str:
    # Handle NULL/None values first
    if val is None or (isinstance(val, str) and val.strip().upper() == "NULL"):
        return "NULL"
    
    # Convert to string for processing
    val_str = str(val).strip()
    
    if col_type:
        col_type_upper = col_type.upper()
        
        # === BOOLEAN ====
        if col_type_upper == 'BOOLEAN':
            if isinstance(val, bool):
                return "1" if val else "0"
            elif val_str.upper() in ("TRUE", "1", "YES"):
                return "1"
            elif val_str.upper() in ("FALSE", "0", "NO"):
                return "0"
            else:
                return "NULL"
        
        # === NUMBERS ====
        elif col_type_upper in ('INTEGER', 'BIGINT', 'SMALLINT', 'TINYINT', 'NUMBER', 'DECIMAL', 'NUMERIC', 'FLOAT', 'DOUBLE'):
            if isinstance(val, (int, float)) or re.fullmatch(r"-?\d+(\.\d+)?", val_str):
                return str(val)
            else:
                return "NULL"
        
        # === TIMESTAMPS ====
        elif 'TIMESTAMP' in col_type_upper or col_type_upper in ('DATE', 'TIME'):
            # For timestamps, wrap in quotes and escape properly
            escaped = val_str.replace("'", "''").replace("\\", "\\\\")
            return f"'{escaped}'"
    
    # === DEFAULT: STRING ====
    # Quote strings, escape single quotes, and preserve literal \n as \\n
    escaped = val_str.replace("\\", "\\\\").replace("'", "''")
    return f"'{escaped}'"


def generate_insert_from_csv(csv_path: str, table_name: str, connection=None, types: List[str] = None) -> None:
    """Original CSV-based function"""
    if not os.path.exists(csv_path):
        print(f"CSV file not found: {csv_path}", file=sys.stderr)
        return
    
    # Get types from Snowflake if connection provided
    if connection and not types:
        try:
            _, types = get_table_types(connection, table_name)
            print(f"Retrieved {len(types)} column types from Snowflake", file=sys.stderr)
        except Exception as e:
            print(f"Error fetching table schema: {e}", file=sys.stderr)
            return
    
    if not types:
        print("No types provided and no Snowflake connection available", file=sys.stderr)
        return
    
    with open(csv_path, newline='', encoding='utf-8') as f:
        reader = csv.reader(f)
        headers = next(reader)
        rows = list(reader)

    cols = ", ".join(headers)
    values = []
    for row in rows:
        formatted = []
        for i, v in enumerate(row):
            col_type = types[i] if i < len(types) else None
            formatted.append(format_value(v, col_type))
        values.append("  (" + ", ".join(formatted) + ")")

    sql = []
    sql.append(f"INSERT INTO {table_name} ({cols})")
    sql.append("VALUES")
    sql.append(",\n".join(values) + ";")
    print("\n".join(sql))


def generate_insert_from_snowflake(connection, source_table: str, target_table: str = None, where_clause: str = None) -> None:
    """Generate INSERT statements from Snowflake table data"""
    if not target_table:
        target_table = source_table
    
    try:
        # Get table schema
        columns, types = get_table_types(connection, source_table)
        print(f"Retrieved {len(columns)} columns from {source_table}", file=sys.stderr)
        
        # Get table data
        rows = get_table_data(connection, source_table, where_clause)
        print(f"Retrieved {len(rows)} rows from {source_table}", file=sys.stderr)
        
        # Generate INSERT statement
        cols = ", ".join(columns)
        values = []
        
        for row in rows:
            formatted = []
            for i, val in enumerate(row):
                col_type = types[i] if i < len(types) else None
                formatted.append(format_value(val, col_type))
            values.append("  (" + ", ".join(formatted) + ")")

        sql = []
        sql.append(f"INSERT INTO {target_table} ({cols})")
        sql.append("VALUES")
        sql.append(",\n".join(values) + ";")
        print("\n".join(sql))
        
    except Exception as e:
        print(f"Error generating INSERT from Snowflake: {e}", file=sys.stderr)


if __name__ == "__main__":
    # Load environment variables from .env file
    load_env()
    
    if len(sys.argv) < 2:
        print("Usage:", file=sys.stderr)
        print("  CSV mode: python gen_insert.py <input.csv> <table_name> [types]", file=sys.stderr)
        print("  CSV mode: python gen_insert.py <input.csv> <table_name> --snowflake", file=sys.stderr)
        print("  Snowflake mode: python gen_insert.py --from-snowflake <source_table> [target_table] [where_clause]", file=sys.stderr)
        print("Types example: STRING,INTEGER,BOOLEAN,FLOAT", file=sys.stderr)
        sys.exit(1)
    
    # Connect to Snowflake if needed
    connection = None
    if "--snowflake" in sys.argv or "--from-snowflake" in sys.argv:
        try:
            connection = snowflake.connector.connect(
                user=os.getenv('SNOWFLAKE_USERNAME'),
                password=os.getenv('SNOWFLAKE_PASSWORD'),
                account=os.getenv('SNOWFLAKE_ACCOUNT'),
                warehouse=os.getenv('SNOWFLAKE_WAREHOUSE'),
                database=os.getenv('SNOWFLAKE_DATABASE'),
                schema=os.getenv('SNOWFLAKE_SCHEMA')
            )
            print("Connected to Snowflake", file=sys.stderr)
        except Exception as e:
            print(f"Failed to connect to Snowflake: {e}", file=sys.stderr)
            sys.exit(1)
    
    try:
        if sys.argv[1] == "--from-snowflake":
            # Snowflake mode
            if len(sys.argv) < 3:
                print("Error: --from-snowflake requires source table name", file=sys.stderr)
                sys.exit(1)
            
            source_table = sys.argv[2]
            target_table = sys.argv[3] if len(sys.argv) > 3 else source_table
            where_clause = sys.argv[4] if len(sys.argv) > 4 else None
            
            generate_insert_from_snowflake(connection, source_table, target_table, where_clause)
        else:
            # CSV mode
            csv_path = sys.argv[1]
            table_name = sys.argv[2]
            
            types = None
            if len(sys.argv) > 3 and sys.argv[3] != "--snowflake":
                types = sys.argv[3].split(',')
            
            generate_insert_from_csv(csv_path, table_name, connection, types)
            
    finally:
        if connection:
            connection.close()