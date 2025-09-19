import { authOptions } from "@/lib/authOptions";
import { callProcedure } from "@/lib/snowflake";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { prePayload } = await request.json();

    if (!prePayload || !Array.isArray(prePayload) || prePayload.length === 0) {
      return NextResponse.json(
        { success: false, error: "Invalid data format" },
        { status: 400 }
      );
    }

    // 1. Call the Snowflake procedure to update the item
    const payload = prePayload.map((item) => ({
      ...item,
      Last_Modified_By: session.user.email,
    }));
    const raw = await callProcedure("PERFORM_SQL_ITEM_INFO", [
      "UPDATE",
      JSON.stringify(payload),
    ]);
    const json = Object.values(raw[0])[0] as string;
    const { Success, Error_Message, Result_Data } = JSON.parse(json);

    if (!Success) {
      return NextResponse.json(
        {
          success: false,
          error: `Failed to update item: ${Error_Message.join(", ")}`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: Result_Data[0],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in edit-item route:", error);
    return NextResponse.json(
      { success: false, error: `Internal server error: ${error}` },
      { status: 500 }
    );
  }
}
