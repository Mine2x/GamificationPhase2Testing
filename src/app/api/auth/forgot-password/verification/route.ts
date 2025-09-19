import { NextResponse } from "next/server";
import { callProcedure } from "@/lib/snowflake";

export async function POST(request: Request) {
  try {
    const { otp, email } = await request.json();
    if (!otp || !email) {
      return NextResponse.json(
        { success: false, error: "Missing OTP or email" },
        { status: 400 }
      );
    }

    // Get user details
    const resp = await callProcedure("PERFORM_SQL_USER_INFO", [
      "SELECT",
      JSON.stringify([{ User_Name: email }]),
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

    const user = Result_Data[0];
    if (new Date() > new Date(user.USER_ONE_TIME_PASSWORD_EXPIRATION)) {
      return NextResponse.json(
        { success: false, error: "OTP expired" },
        { status: 400 }
      );
    }

    if (otp !== user.USER_ONE_TIME_PASSWORD) {
      return NextResponse.json(
        { success: false, error: "Invalid OTP" },
        { status: 400 }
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
