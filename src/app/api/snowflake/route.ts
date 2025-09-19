import { NextResponse } from "next/server";
import { callProcedure } from "@/lib/snowflake";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  // define a mapping of type to procedure name here
  const procedureMap: Record<string, string> = {
    leaderboard: "GET_LEADERBOARD_DETAILS_JS",
    ideaboard: "GET_IDEABOARD_INFO_JS",
  };

  const proc = procedureMap[type ?? ""];
  if (!proc) {
    return NextResponse.json(
      { error: "Invalid type parameter" },
      { status: 400 }
    );
  }

  try {
    // callProcedure returns an array of rows
    const result = await callProcedure(proc);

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
    console.error(`Error calling ${proc}:`, err);
    return NextResponse.json(
      { error: err.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  // define a mapping of type to procedure name here
  const procedureMap: Record<string, string> = {
    ideaboard: "PERFORM_SQL_IDEABOARD_INFO",
    // add more mappings as needed
  };

  const proc = procedureMap[type ?? ""];
  if (!proc) {
    return NextResponse.json(
      { error: "Invalid type parameter" },
      { status: 400 }
    );
  }

  try {
    const { SqlData } = await request.json();
    if (!SqlData) {
      return NextResponse.json(
        { error: "Missing SqlData in request body" },
        { status: 400 }
      );
    }

    // callProcedure returns an array of rows
    const result = await callProcedure(proc, [
      "INSERT",
      JSON.stringify(SqlData),
    ]);

    // handle the result
    let data;
    if (result.length === 1 && Object.keys(result[0]).length === 1) {
      const raw = Object.values(result[0])[0] as any;
      data = JSON.parse(raw);
    } else {
      data = result;
    }
    return NextResponse.json({ data });
  } catch (err: any) {
    console.error(`Error calling ${proc}:`, err);
    return NextResponse.json(
      { error: err.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  // define a mapping of type to procedure name here
  const procedureMap: Record<string, string> = {
    ideaboard: "DELETE_IDEABOARD_ITEM_JS",
    // add more mappings as needed
  };

  const proc = procedureMap[type ?? ""];
  if (!proc) {
    return NextResponse.json(
      { error: "Invalid type parameter" },
      { status: 400 }
    );
  }

  try {
    const { SqlData } = await request.json();
    if (!SqlData) {
      return NextResponse.json(
        { error: "Missing SqlData in request body" },
        { status: 400 }
      );
    }

    // callProcedure returns an array of rows
    const result = await callProcedure(proc, [
      "DELETE",
      JSON.stringify(SqlData),
    ]);

    // handle the result
    let data;
    if (result.length === 1 && Object.keys(result[0]).length === 1) {
      data = Object.values(result[0])[0] as any[];
    } else {
      data = result;
    }
    return NextResponse.json({ data });
  } catch (err: any) {
    console.error(`Error calling ${proc}:`, err);
    return NextResponse.json(
      { error: err.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
