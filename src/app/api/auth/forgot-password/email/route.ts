import { NextResponse } from "next/server";
import { sendOtpEmail } from "@/lib/changePasswordEmail";
import { callProcedure } from "@/lib/snowflake";
import { formatDateForSnowflake } from "@/components/dateformater";

export async function POST(request: Request) {
  try {
    const { to } = await request.json();
    if (!to) {
      return NextResponse.json(
        { success: false, error: "Missing 'to' address" },
        { status: 400 }
      );
    }

    // Check if user exists
    const resp = await callProcedure("PERFORM_SQL_USER_INFO", [
      "SELECT",
      JSON.stringify([{ User_Name: to }]),
    ]);
    const json = Object.values(resp[0])[0] as string;
    const { Success, Error_Message, Result_Data } = JSON.parse(json);

    if (!Success) {
      console.error("User info proc error:", Error_Message);
      return NextResponse.json(
        { success: false, error: Error_Message },
        { status: 500 }
      );
    }

    if (Result_Data.length === 0) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    // Generate a random 6-character token
    const token = Math.floor(100000 + Math.random() * 900000).toString();

    // Update USER_INFO table with token in USER_ONE_TIME_PASSWORD
    const updateResp = await callProcedure("PERFORM_SQL_USER_INFO", [
      "UPDATE",
      JSON.stringify([
        {
          Pk: Result_Data[0].PK,
          User_Name: to,
          User_One_Time_Password: token,
          User_One_Time_Password_Expiration: await formatDateForSnowflake(
            new Date(Date.now() + 15 * 60 * 1000).toISOString()
          ),
          Last_Modified_Date: await formatDateForSnowflake(
            new Date().toISOString()
          ), // always pass optimistic locking
          Last_Modified_By: "SYSTEM",
        },
      ]),
    ]);

    const updateJson = Object.values(updateResp[0])[0] as string;
    const { Success: updateSuccess, Error_Message: updateError } =
      JSON.parse(updateJson);
    if (!updateSuccess) {
      return NextResponse.json(
        { success: false, error: `Update failed in Snowflake: ${updateError}` },
        { status: 500 }
      );
    }

    // Send OTP email
    await sendOtpEmail(to, token);

    return NextResponse.json({
      success: true,
      data: { userPK: Result_Data[0].PK },
    });
  } catch (err: any) {
    console.error("send-test-email error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}
