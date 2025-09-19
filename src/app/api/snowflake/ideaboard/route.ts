import { NextResponse } from "next/server";
import { callProcedure } from "@/lib/snowflake";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  // define a mapping of type to procedure name here
  const procedureMap: Record<string, string> = {};

  const proc = procedureMap[type ?? ""];
  if (!proc) {
    return NextResponse.json(
      { error: "Invalid type parameter" },
      { status: 400 }
    );
  }

  try {
    // callProcedure returns an array of rows
    const result = await callProcedure(proc, ["%"]);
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
    getallidea: "PERFORM_SQL_IDEABOARD_INFO",
    getideacat: "PERFORM_SQL_IDEABOARD_CATEGORY",
    addidea: "PERFORM_SQL_IDEABOARD_INFO",
    addidealike: "PERFORM_SQL_IDEABOARD_DETAILS",
    getidealike: "PERFORM_SQL_IDEABOARD_DETAILS",
    getideacomment: "PERFORM_SQL_IDEABOARD_COMMENT_INFO",
    addideacomment: "PERFORM_SQL_IDEABOARD_COMMENT_INFO",
    likeideacomment: "PERFORM_SQL_IDEABOARD_COMMENT_DETAILS",
    getuser: "PERFORM_SQL_USER_INFO",
    addkudos: "PERFORM_SQL_KUDOBOARD_INFO",
    getkudos: "PERFORM_SQL_KUDOBOARD_INFO",
    getallbadges: "PERFORM_SQL_KUDOBOARD_BADGE_INFO",
    getkudostokens: "PERFORM_SQL_USER_INVENTORY",
    addideacat: "PERFORM_SQL_IDEABOARD_CATEGORY",
    addkudosbadge: "PERFORM_SQL_KUDOBOARD_BADGE_INFO",
    addkudoslike: "PERFORM_SQL_KUDOBOARD_DETAILS",
    getkudoslike: "PERFORM_SQL_KUDOBOARD_DETAILS",
    // add more mappings as needed
  };

  // map type to operation type
  const operationMap: Record<string, "INSERT" | "SELECT" | "DELETE"> = {
    getallidea: "SELECT",
    getideacat: "SELECT",
    addidea: "INSERT",
    addidealike: "INSERT",
    getidealike: "SELECT",
    getideacomment: "SELECT",
    addideacomment: "INSERT",
    likeideacomment: "INSERT",
    getuser: "SELECT",
    addkudos: "INSERT",
    getkudos: "SELECT",
    getallbadges: "SELECT",
    getkudostokens: "SELECT",
    addideacat: "INSERT",
    addkudosbadge: "INSERT",
    addkudoslike: "INSERT",
    getkudoslike: "SELECT",
  };

  const proc = procedureMap[type ?? ""];
  const operation = operationMap[type ?? ""] ?? "INSERT";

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
      operation,
      JSON.stringify(SqlData),
    ]);

    // handle the result
    let data;
    if (
      operation === "SELECT" &&
      !(result.length === 1 && typeof Object.values(result[0]) === "string")
    ) {
      // SELECT returning a clean row set
      const resJson = JSON.parse(Object.values(result[0])[0] as string);
      try {
        data = resJson["Result_Data"];
      } catch {
        data = resJson;
      }
    } else if (result.length === 1 && Object.keys(result[0]).length === 1) {
      // JSON-wrapped single column
      const data = Object.values(result[0])[0] as any;
      const parsedData = JSON.parse(data);
      if (!parsedData.Success) {
        throw new Error(
          parsedData.Error_Message?.[0] || "Unknown post failure"
        );
      }
    } else {
      // fallback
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

export async function PUT(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  // define a mapping of type to procedure name here
  const procedureMap: Record<string, string> = {
    editidea: "PERFORM_SQL_IDEABOARD_INFO",
    editkudos: "PERFORM_SQL_KUDOBOARD_INFO",
    editideacat: "PERFORM_SQL_IDEABOARD_CATEGORY",
    editkudosbadge: "PERFORM_SQL_KUDOBOARD_BADGE_INFO",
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
      "UPDATE",
      JSON.stringify(SqlData),
    ]);

    // handle the result
    let data;
    if (result.length === 1 && Object.keys(result[0]).length === 1) {
      data = Object.values(result[0])[0] as any;
      const parsedData = JSON.parse(data);
      // if returned json success field is false, throw error
      if (!parsedData.Success) {
        throw new Error(
          parsedData.Error_Message?.[0] || "Unknown update failure"
        );
      }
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
    deleteidea: "PERFORM_SQL_IDEABOARD_INFO",
    removeidealike: "PERFORM_SQL_IDEABOARD_DETAILS",
    removekudoslike: "PERFORM_SQL_KUDOBOARD_DETAILS",
    removecomment: "PERFORM_SQL_IDEABOARD_COMMENT_INFO",
    deletekudos: "PERFORM_SQL_KUDOBOARD_INFO",
    deleteideacat: "PERFORM_SQL_IDEABOARD_CATEGORY",
    deletekudosbadge: "PERFORM_SQL_KUDOBOARD_BADGE_INFO",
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
