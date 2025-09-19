import { NextResponse } from "next/server";
import { callProcedure } from "@/lib/snowflake";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  // define a mapping of type to procedure name here
  const procedureMap: Record<string, string> = {
    getteam: "PERFORM_SQL_USER_TEAM",
    getuser: "PERFORM_SQL_USER_INFO",
  };

  const proc = procedureMap[type ?? ""];
  if (!proc) {
    return NextResponse.json(
      { error: "Invalid type parameter" },
      { status: 400 }
    );
  }

  let sqlData;
  if (type === "getteam") {
    sqlData = [
      {
        User_Name: "%",
        User_Team_Name: "%",
      },
    ];
  } else if (type === "getuser") {
    sqlData = [
      {
        User_Name: "%",
      },
    ];
  }

  try {
    // callProcedure returns an array of rows
    const result = await callProcedure(proc, [
      "SELECT",
      JSON.stringify(sqlData),
    ]);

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
    addteam: "PERFORM_SQL_USER_TEAM",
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
      data = Object.values(result[0])[0] as any;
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
    removeadmin: "PERFORM_SQL_USER_TEAM",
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
      data = Object.values(result[0])[0] as any;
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
