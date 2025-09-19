import { NextResponse } from "next/server";
import { callProcedure } from "@/lib/snowflake";

export async function GET(request: Request) {
  // Parse query params
  const url = new URL(request.url);
  const type = url.searchParams.get("type");

  // Map `type` -> stored procedure name
  const procedureMap: Record<string, string> = {
    get_all: "PERFORM_SQL_LEADERBOARD_DETAILS",
  };

  const procName = type ? procedureMap[type] : undefined;
  if (!procName) {
    return NextResponse.json(
      { error: "Invalid or missing 'type' parameter" },
      { status: 400 }
    );
  }

  try {
    // Call the Snowflake JS procedure and pass [SqlType, SqlData] as args: here SqlType="SELECT", SqlData="[]"
    const raw = await callProcedure(procName, ["SELECT", JSON.stringify([{}])]);

    // Extract the JSON payload if it's returned as a single‐column JSON string
    let payload: string;
    if (raw.length === 1 && Object.keys(raw[0]).length === 1) {
      payload = Object.values(raw[0])[0] as string;
    } else {
      // Unexpected format: return raw directly
      return NextResponse.json({ data: raw });
    }

    // Parse the procedure's JSON result
    const { Success, Error_Message, Result_Data } = JSON.parse(payload);
    if (!Success) {
      console.error("Snowflake error:", Error_Message);
      return NextResponse.json({ error: Error_Message }, { status: 500 });
    }

    // Respond with the leaderboard rows
    return NextResponse.json({ data: Result_Data });
  } catch (err: any) {
    console.error(`Error calling ${procName}:`, err);
    return NextResponse.json(
      { error: err?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
