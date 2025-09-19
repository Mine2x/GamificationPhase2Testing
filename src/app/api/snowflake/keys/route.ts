import { authOptions } from "@/lib/authOptions";
import { callProcedure } from "@/lib/snowflake";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authOptions);
  const userEmail = session?.user?.email;
  if (!userEmail) {
    return NextResponse.json(
      { success: true, data: { spinKeys: 0, treasureKeys: 0 } },
      { status: 201 }
    );
  }

  try {
    // Call the proc to get current SPIN_KEY count
    const raw_s = await callProcedure("PERFORM_SQL_USER_INVENTORY", [
      "SELECT",
      JSON.stringify([
        {
          User_Name: userEmail,
        },
      ]),
    ]);
    if (!raw_s?.[0]) {
      throw new Error("Inventory procedure returned no data");
    }

    // Parse the single‐column JSON string
    const json_s = Object.values(raw_s[0])[0] as string;
    const {
      Success: Success_s,
      Error_Message: Error_Message_s,
      Result_Data: Result_Data_s,
    } = JSON.parse(json_s);
    if (!Success_s) {
      return NextResponse.json(
        { success: false, error: Error_Message_s },
        { status: 500 }
      );
    }

    // Extract the balance (0 if missing)
    const spinKeys: number =
      Result_Data_s.find(
        (item: { ITEM_NAME: string; ITEM_QUANTITY: number }) =>
          item.ITEM_NAME === "SPIN_KEY"
      )?.ITEM_QUANTITY ?? 0;
    const treasureKeys: number =
      Result_Data_s.find(
        (item: { ITEM_NAME: string; ITEM_QUANTITY: number }) =>
          item.ITEM_NAME === "TREASURE_KEY"
      )?.ITEM_QUANTITY ?? 0;

    return NextResponse.json({
      success: true,
      data: {
        spinKeys: spinKeys,
        treasureKeys: treasureKeys,
      },
    });
  } catch (err: any) {
    console.error("Error in GET /api/snowflake/keys:", err);
    return NextResponse.json(
      { error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}
