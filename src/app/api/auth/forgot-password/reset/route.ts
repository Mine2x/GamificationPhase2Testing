import { NextResponse } from "next/server";
import { sendOtpEmail } from "@/lib/changePasswordEmail";
import { callProcedure } from "@/lib/snowflake";
import { formatDateForSnowflake } from "@/components/dateformater";
import { saltAndHashPassword } from "@/lib/serverUtils";

export async function POST(request: Request) {
  try {
    const { email, newPassword, userPK } = await request.json();
    if (!email || !newPassword || !userPK) {
      return NextResponse.json(
        { success: false, error: "Missing 'email', 'newPassword' or 'userPK'" },
        { status: 400 }
      );
    }

    const newPasswordHash = await saltAndHashPassword(email, newPassword);
    const resp = await callProcedure("PERFORM_SQL_USER_INFO", [
      "UPDATE",
      JSON.stringify([
        {
          Pk: userPK,
          User_Name: email,
          User_Password: newPasswordHash,
          Last_Modified_Date: await formatDateForSnowflake(
            // always pass optimistic locking
            new Date().toISOString()
          ),
          Last_Modified_By: "SYSTEM",
        },
      ]),
    ]);

    const json = Object.values(resp[0])[0] as string;
    const { Success, Error_Message } = JSON.parse(json);
    if (!Success) {
      console.error("User info update proc error:", Error_Message);
      return NextResponse.json(
        { success: false, error: Error_Message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("send-test-email error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}
