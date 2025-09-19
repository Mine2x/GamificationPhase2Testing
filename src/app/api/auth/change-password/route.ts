import { formatDateForSnowflake } from "@/components/dateformater";
import { getRequiredSession } from "@/lib/session";
import { callProcedure } from "@/lib/snowflake";
import { saltAndHashPassword, saltPassword } from "@/lib/serverUtils";
import { compare } from "bcrypt";
import { NextResponse } from "next/server";

interface changPasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export async function POST(request: Request) {
  // Current user details
  const session = await getRequiredSession();
  const email = session?.user?.email;

  const body: changPasswordRequest = await request.json();
  const { currentPassword, newPassword } = body;

  try {
    const raw = await callProcedure("PERFORM_SQL_USER_INFO", [
      "SELECT",
      JSON.stringify([{ User_Name: email }]),
    ]);

    const json = Object.values(raw[0])[0] as string;
    const { Success, Error_Message, Result_Data } = JSON.parse(json);
    if (!Success || Result_Data.length === 0) {
      console.error("User info proc error:", Error_Message);
      return NextResponse.json(
        { success: false, error: Error_Message },
        { status: 500 }
      );
    }

    // Compare passwords with bcrypt
    const user = Result_Data[0];
    const saltedCurrent = saltPassword(email, currentPassword);
    const isValid = await compare(saltedCurrent, user.USER_PASSWORD);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Current password is incorrect" },
        { status: 401 }
      );
    }

    // Cannot set password to same password
    if (currentPassword === newPassword) {
      return NextResponse.json(
        {
          success: false,
          error: "New password must be different from current password",
        },
        { status: 400 }
      );
    }

    // Update password
    const hashedNewPassword = await saltAndHashPassword(email, newPassword);
    const updateRaw = await callProcedure("PERFORM_SQL_USER_INFO", [
      "UPDATE",
      JSON.stringify([
        {
          Pk: session.user.id,
          User_Name: email,
          User_Password: hashedNewPassword,
          Last_Modified_Date: await formatDateForSnowflake(
            new Date().toISOString()
          ),
          Last_Modified_By: email,
        },
      ]),
    ]);

    const updateJson = Object.values(updateRaw[0])[0] as string;
    const { Success: updateSuccess, Error_Message: updateError } =
      JSON.parse(updateJson);
    if (!updateSuccess) {
      console.error("User update proc error:", updateError);
      return NextResponse.json(
        { success: false, error: updateError },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error changing password:", error);
    return NextResponse.json({
      success: false,
      error: "Error changing password",
      status: 500,
    });
  }
}
