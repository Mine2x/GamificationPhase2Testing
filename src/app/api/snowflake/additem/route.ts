import { NextResponse } from "next/server";
import { callProcedure } from "@/lib/snowflake";
import { getRequiredSession } from "@/lib/session";
import { groupItems } from "@/lib/utils";
import { GroupedItem } from "@/app/createmaster/additem/types";
import { Item } from "@/types/item";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  // define a mapping of type to procedure name here
  const procedureMap: Record<string, string> = {
    getitems: "PERFORM_SQL_ITEM_INFO",
  };

  const proc = procedureMap[type ?? ""];
  if (!proc) {
    return NextResponse.json(
      { error: "Invalid type parameter" },
      { status: 400 }
    );
  }
  let sqlData;
  sqlData = [
    {
      Item_Type: "%",
    },
  ];

  // callProcedure returns an array of rows
  try {
    const raw = await callProcedure(proc, ["SELECT", JSON.stringify(sqlData)]);

    const json = Object.values(raw[0])[0] as string;
    const { Success, Error_Message, Result_Data } = JSON.parse(json);

    if (!Success) {
      console.error("Error calling procedure:", Error_Message);
      return NextResponse.json({ error: Error_Message }, { status: 500 });
    }

    return NextResponse.json({ data: Result_Data });
  } catch (err: any) {
    console.error("Error calling ", proc, ":", err);
    return NextResponse.json(
      { error: err.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getRequiredSession();
  const email = session.user.email;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  // define a mapping of type to procedure name here
  const procedureMap: Record<string, string> = {
    addItem: "PERFORM_SQL_ITEM_INFO",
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

    const payload = SqlData.map((item: any) => {
      return {
        ...item,
        Last_Modified_By: email, // add last modified by field
      };
    });

    // callProcedure returns an array of rows
    const result = await callProcedure(proc, [
      "INSERT",
      JSON.stringify(payload),
    ]);

    // handle the result
    const json = Object.values(result[0])[0] as string;
    const { Success, Error_Message, Result_Data } = JSON.parse(json);
    if (!Success) {
      console.error("Error calling procedure:", Error_Message);
      return NextResponse.json({ error: Error_Message }, { status: 400 });
    }

    const newItem: Item[] = Result_Data.map((item: any) => {
      return {
        ...item,
        ITEM_LAST_MODIFIED_DATE: item.LAST_MODIFIED_DATE,
        ITEM_LAST_MODIFIED_BY: item.LAST_MODIFIED_BY,
      };
    });

    return NextResponse.json({ success: true, data: newItem }, { status: 200 });
  } catch (err: any) {
    console.error(`Error calling ${proc}:`, err);
    return NextResponse.json(
      { error: err.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const session = await getRequiredSession();
  const email = session.user.email;

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  // define a mapping of type to procedure name here
  const procedureMap: Record<string, string> = {
    editItem: "PERFORM_SQL_ITEM_INFO",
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
    // Put last modified by field into sqldata
    if (SqlData && (Array.isArray(SqlData) || SqlData instanceof Array)) {
      SqlData.forEach((item) => {
        item.Last_Modified_By = email;
      });
    } else {
      console.error("Invalid SqlData:", SqlData);
      return NextResponse.json(
        {
          error:
            "Invalid SqlData format. Expected array, got: " + typeof SqlData,
        },
        { status: 400 }
      );
    }

    // callProcedure returns an array of rows
    const result = await callProcedure(proc, [
      "UPDATE",
      JSON.stringify(SqlData),
    ]);

    // handle the result
    const json = Object.values(result[0])[0] as string;
    const { Success, Error_Message, Result_Data } = JSON.parse(json);
    if (!Success) {
      console.error("Error calling procedure:", Error_Message);
      return NextResponse.json({ error: Error_Message }, { status: 400 });
    }

    const processed: Item[] = Result_Data.map((item: any) => {
      return {
        ...item,
        ITEM_LAST_MODIFIED_DATE: item.LAST_MODIFIED_DATE,
        ITEM_LAST_MODIFIED_BY: item.LAST_MODIFIED_BY,
      };
    });

    const grouped = groupItems(processed) as Record<string, GroupedItem>;
    return NextResponse.json({ success: true, data: grouped }, { status: 200 });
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
    deleteItem: "PERFORM_SQL_ITEM_INFO",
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

    const json = Object.values(result[0])[0] as string;
    const { Success, Error_Message, Result_Data } = JSON.parse(json);
    if (!Success) {
      console.error("Error calling procedure:", Error_Message);
      return NextResponse.json({ error: Error_Message }, { status: 400 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    console.error(`Error calling ${proc}:`, err);
    return NextResponse.json(
      { error: err.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
