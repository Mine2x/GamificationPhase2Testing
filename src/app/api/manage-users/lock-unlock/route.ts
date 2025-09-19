import { formatDateForSnowflake } from "@/components/dateformater";
import { getRequiredSession } from "@/lib/session";
import { callProcedure } from "@/lib/snowflake";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const session = await getRequiredSession();

  try {
    const { userId, userName, actionType, timeOpened } = await request.json();
    if (!userId || !userName || !actionType || !timeOpened) {
      return NextResponse.json(
        { error: "Invalid request data" },
        { status: 400 }
      );
    }

    const sqlData = JSON.stringify([
      {
        Pk: userId,
        User_Name: userName,
        User_Is_Locked: actionType === "lock" ? 1 : 0,
        User_Locked_Date: await formatDateForSnowflake(
          new Date().toISOString()
        ),
        User_Locked_By: session.user.name,
        Failed_Login_Count: actionType === "unlock" ? 0 : null,
        Last_Modified_By: session.user.name,
        Last_Modified_Date: await formatDateForSnowflake(timeOpened),
      },
    ]);
    const raw = await callProcedure("PERFORM_SQL_USER_INFO", [
      "UPDATE",
      sqlData,
    ]);

    const json = Object.values(raw[0])[0] as string;
    const { Success, Error_Message } = JSON.parse(json);

    if (!Success) {
      return NextResponse.json(
        { error: Error_Message || "Failed to update user status" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "User status updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in POST /api/manage-users/lock-unlock:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
