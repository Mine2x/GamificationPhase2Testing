import { getRequiredSession } from "@/lib/session";
import { callProcedure } from "@/lib/snowflake";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const session = await getRequiredSession();
  if (session?.user?.role === "01_USER") {
    return NextResponse.json(
      {
        success: false,
        error: "You do not have permission to unlock accounts.",
      },
      { status: 403 }
    );
  }
  try {
    const { Pk, User_Name, Last_Modified_Date } = await request.json();
    if (!Pk || !User_Name || !Last_Modified_Date) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Call the procedure to unlock the account
    const raw = await callProcedure("PERFORM_SQL_USER_INFO", [
      "UPDATE",
      {
        Pk,
        User_Name,
        User_Is_Locked: 0,
        Last_Modified_Date,
        Failed_Login_Count: 0,
      },
    ]);

    // Parse the response
    const json = Object.values(raw[0])[0] as string;
    const { Success, Error_Message, _ } = JSON.parse(json);
    if (!Success) {
      console.error("Unlock account proc error:", Error_Message);
      return NextResponse.json(
        { success: false, error: Error_Message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Account unlocked successfully",
    });
  } catch (err: any) {
    console.error("Error in POST /api/auth/unlock-account:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}
