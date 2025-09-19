import { formatDateForSnowflake } from "@/components/dateformater";
import { getRequiredSession } from "@/lib/session";
import { callProcedure } from "@/lib/snowflake";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const session = await getRequiredSession();

  try {
    const body = await request.json();

    console.log("Received body: ", body);

    if (
      !body ||
      !body.Pk ||
      !body.User_Name ||
      !body.newUserDescription ||
      !body.newUserShortDescription ||
      !body.newUserRole ||
      !body.timeOpened
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid request data" },
        { status: 400 }
      );
    }

    console.log("Final payload to Snowflake:", JSON.stringify([
      {
        Pk: body.Pk,
        User_Name: body.User_Name,
        User_Description: body.newUserDescription,
        User_Short_Description: body.newUserShortDescription,
        User_Role: body.newUserRole,
        User_LeaderBoard_Is_Included:
          body.newUserLeaderboardIncluded === true
            ? "TRUE"
            : body.newUserLeaderboardIncluded === false
              ? "FALSE"
              : null,
        User_Organization_Name: body.newUserOrganization,
        Last_Modified_Date: await formatDateForSnowflake(body.timeOpened),
        Last_Modified_By: session?.user?.email,
      },
    ]));


    const raw = await callProcedure("PERFORM_SQL_USER_INFO", [
      "UPDATE",
      JSON.stringify([
        {
          Pk: body.Pk,
          User_Name: body.User_Name,
          User_Description: body.newUserDescription,
          User_Short_Description: body.newUserShortDescription,
          User_Role: body.newUserRole,
          User_LeaderBoard_Is_Included:
            body.newUserLeaderboardIncluded === true
              ? "TRUE"
              : body.newUserLeaderboardIncluded === false
                ? "FALSE"
                : null,
          User_Organization_Name: body.newUserOrganization,
          Last_Modified_Date: await formatDateForSnowflake(body.timeOpened),
          Last_Modified_By: session?.user?.email,
        },
      ]),
    ]);

    const json = Object.values(raw[0])[0] as string;
    const { Success, Error_Message } = JSON.parse(json);
    if (!Success) {
      return NextResponse.json({
        success: false,
        error: Error_Message || "Failed to update user name",
      });
    }

    return NextResponse.json({
      success: true,
      message: "User name updated successfully",
      userDescription: body.newUserDescription,
    });
  } catch (error) {
    console.error("Error in POST /api/manage-users/edit-user-details:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
