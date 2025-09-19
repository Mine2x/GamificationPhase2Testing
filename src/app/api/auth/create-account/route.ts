import { NextResponse } from "next/server";
import { callProcedure } from "@/lib/snowflake";
import { getRequiredSession } from "@/lib/session";
import { Team } from "../auth";
import { saltAndHashPassword } from "@/lib/serverUtils";

export async function POST(request: Request) {
  const session = await getRequiredSession();
  if (!session) {
    return NextResponse.json(
      { error: "Admin must be logged in to create user." },
      { status: 401 }
    );
  }

  const {
    email,
    password,
    name,
    selectedAvatarName,
    selectedRole,
    selectedTeams,
    selectedTeamsUsernames,
    organizationName,
  } = await request.json();

  if (
    !email ||
    !password ||
    !name ||
    !selectedAvatarName ||
    !selectedRole ||
    !selectedTeams ||
    !selectedTeamsUsernames
  ) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  // ====
  // Find if email is already associated with an account
  // ====
  const raw = await callProcedure("PERFORM_SQL_USER_INFO", [
    "SELECT",
    JSON.stringify([{ User_Name: email }]),
  ]);

  const json = Object.values(raw[0])[0] as string;
  const { Success, Error_Message, Result_Data } = JSON.parse(json);
  if (!Success) {
    console.error("User info proc error:", Error_Message);
    return NextResponse.json({ error: Error_Message }, { status: 500 });
  }

  if (Result_Data && Result_Data.length > 0) {
    return NextResponse.json(
      { error: "Email is already associated with an account" },
      { status: 400 }
    );
  }

  // ====
  // Create new account
  // ====
  // Salt and hash the password
  const passwordHash = await saltAndHashPassword(email, password);

  // Build the JSON payload for your proc
  const sqlDataUserInfoTable = JSON.stringify([
    {
      User_Name: email,
      User_Description: name,
      User_Short_Description: name,
      User_Avatar_Name: selectedAvatarName,
      User_Level_Name: "LEVEL_01",
      User_Organization_Name: organizationName === "" ? null : organizationName,
      User_Role: selectedRole,
      User_LeaderBoard_Is_Included: "Y",
      User_Is_Locked: "N",
      User_Locked_Date: null,
      User_Locked_By: "",
      User_Password: passwordHash,
      User_One_Time_Password: "",
      User_One_Time_Password_Expiry_Date: null,
      Last_Modified_By: email,
    },
  ]);

  const sqlDataUserTeamTable = JSON.stringify(
    selectedTeams.map((team: Team, idx: number) => ({
      User_Name: email,
      User_Team_Name: team.USER_TEAM_NAME,
      User_Team_User_Name: selectedTeamsUsernames[idx],
      Last_Modified_By: session.user.email,
    }))
  );

  // Call proc PERFORM_SQL_USER_INFO with type INSERT
  await callProcedure("PERFORM_SQL_USER_INFO", [
    "INSERT",
    sqlDataUserInfoTable,
  ]);

  // Call proc PERFORM_SQL_USER_TEAM with type INSERT
  await callProcedure("PERFORM_SQL_USER_TEAM", [
    "INSERT",
    sqlDataUserTeamTable,
  ]);

  return NextResponse.json({ success: true });
}
