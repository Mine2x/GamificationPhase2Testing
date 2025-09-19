import { NextResponse } from "next/server";
import { callProcedure } from "@/lib/snowflake";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  // define a mapping of type to procedure name here
  const procedureMap: Record<string, string> = {
    get_items: "PERFORM_SQL_ITEM_INFO",
    get_userinventoryinformation: "PERFORM_SQL_USER_INVENTORY",
    get_transactions: "PERFORM_SQL_USER_INVENTORY_DETAILS",
  };

  const sqlTypeMap: Record<string, string> = {
    get_items: "SELECT",
    get_userinventoryinformation: "SELECT",
    get_transactions: "SELECT",
  };

  const sqlDataMap = (type: string, email: string) => {
    switch (type) {
      case "get_items":
        return JSON.stringify([{ Item_Type: "03_MARKET" }]);
      case "get_userinventoryinformation":
      case "get_transactions":
        return JSON.stringify([{ User_Name: email }]);
      default:
        return "";
    }
  };

  const proc = procedureMap[type ?? ""];
  if (!proc || !type) {
    return NextResponse.json(
      { error: "Invalid type parameter" },
      { status: 400 }
    );
  }

  try {
    const email = searchParams.get("email") || "";
    const Sqltype = sqlTypeMap[type] || "";
    const Sqldata = sqlDataMap(type, email);

    const result = await callProcedure(proc, [Sqltype, Sqldata]);

    // if there’s exactly one row and one column, assume that column holds
    // the real array we want:
    let data;
    if (result.length === 1 && Object.keys(result[0]).length === 1) {
      data = Object.values(result[0])[0] as any[];
    } else {
      // fallback to whatever came back
      data = result;
    }

    return NextResponse.json({ data });
  } catch (err: any) {
    console.error("Error calling ", proc, ":", err);
    return NextResponse.json(
      { error: err.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}

type Transaction = {
  proc: string;
  parameters: string[];
};

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  const procedureMap: Record<string, string> = {
    purchase: "PERFORM_SQL_USER_INVENTORY_DETAILS",
    // Add other types here if needed
  };

  const sqlTypeMap: Record<string, string> = {
    purchase: "INSERT",
    // Add other SQL operation types here if needed
  };

  const { Sqldata } = await request.json();

  if (!Sqldata) {
    return NextResponse.json(
      { error: "Missing Sqldata in request body" },
      { status: 400 }
    );
  }

  const proc = procedureMap[type ?? ""];
  const sqlType = sqlTypeMap[type ?? ""];

  if (!proc || !sqlType) {
    return NextResponse.json(
      { error: `Unsupported or missing type: ${type}` },
      { status: 400 }
    );
  }

  try {
    const args = [sqlType, JSON.stringify(Sqldata)];
    const rawRes = await callProcedure(proc, args);
    console.log("Raw procedure result:", rawRes);

    const returnKey = Object.keys(rawRes?.[0] ?? {})[0];
    const returnStr = rawRes?.[0]?.[returnKey];

    let parsed = null;
    try {
      parsed = JSON.parse(returnStr);
    } catch (err) {
      return NextResponse.json(
        { error: "Invalid JSON returned from procedure" },
        { status: 500 }
      );
    }

    return NextResponse.json({ result: parsed });
  } catch (err: any) {
    console.error(`Error calling ${proc}:`, err);
    return NextResponse.json(
      { error: err.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
