"use server";
import z from "zod";
import { createUserSchema } from "./schema";
import { getRequiredSession } from "@/lib/session";
import { callProcedure } from "@/lib/snowflake";
import { saltAndHashPassword } from "@/lib/serverUtils";

export async function createUserAccount(prevState: any, formData: FormData) {
  try {
    // 1. Get session
    const session = await getRequiredSession();
    if (!session) {
      return {
        success: false,
        message: "Admin must be logged in to create user.",
        errors: {},
      };
    }

    // 2. Extract and validate form data
    const rawData = {
      name: formData.get("name") as string,
      shortname: formData.get("shortname") as string,
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      confirmPassword: formData.get("confirmPassword") as string,
      selectedAvatarName: formData.get("selectedAvatarName") as string,
      selectedRole: formData.get("selectedRole") as string,
      userLeaderBoardIsIncluded: formData.get("User_LeaderBoard_Is_Included") as string,
      organizationName: (formData.get("organizationName") as string) || "",
      selectedTeams: formData.get("selectedTeams") as string,
      selectedTeamsUsernames: formData.get("selectedTeamsUsernames") as string,
    };

    const validatedFields = createUserSchema.safeParse(rawData);

    if (!validatedFields.success) {
      const fieldErrors = z.treeifyError(validatedFields.error);
      return {
        success: false,
        message: "Please check your input and try again.",
        errors: fieldErrors,
      };
    }

    const {
      name,
      shortname,
      email,
      password,
      selectedAvatarName,
      selectedRole,
      userLeaderBoardIsIncluded,
      organizationName,
      selectedTeams,
      selectedTeamsUsernames,
    } = validatedFields.data;

    // 3. Parse JSON data safely
    let teams, usernames;
    try {
      teams = JSON.parse(selectedTeams);
      usernames = JSON.parse(selectedTeamsUsernames);
    } catch (error) {
      return {
        success: false,
        message: "Invalid team data format.",
        errors: {},
      };
    }

    // 4. Check if email already exists
    const userInfoRaw = await callProcedure("PERFORM_SQL_USER_INFO", [
      "SELECT",
      JSON.stringify([{ User_Name: email }]),
    ]);

    const userInfoJson = Object.values(userInfoRaw[0])[0] as string;
    const {
      Success: userInfoSuccess,
      Error_Message,
      Result_Data,
    } = JSON.parse(userInfoJson);

    if (!userInfoSuccess) {
      console.error("User info proc error:", Error_Message);
      return {
        success: false,
        message: Error_Message || "Database error occurred",
        errors: {},
      };
    }

    if (Result_Data && Result_Data.length > 0) {
      return {
        success: false,
        message: "Email is already associated with an account",
        errors: { email: ["Email is already in use"] },
      };
    }

    // 5. Create new account
    const passwordHash = await saltAndHashPassword(email, password);

    const sqlDataUserInfoTable = JSON.stringify([
      {
        User_Name: email,
        User_Description: name,
        User_Short_Description: shortname,
        User_Avatar_Name: selectedAvatarName,
        User_Level_Name: "LEVEL_01",
        User_Organization_Name: organizationName || null,
        User_Role: selectedRole,
        User_LeaderBoard_Is_Included: userLeaderBoardIsIncluded,
        User_Is_Locked: "N",
        User_Locked_Date: null,
        User_Locked_By: "",
        User_Password: passwordHash,
        User_One_Time_Password: "",
        User_One_Time_Password_Expiry_Date: null,
        Last_Modified_By: session.user.email,
      },
    ]);

    const sqlDataUserTeamTable = JSON.stringify(
      teams.map((team: any, idx: number) => ({
        User_Name: email,
        User_Team_Name: team.USER_TEAM_NAME,
        User_Team_User_Name: usernames[idx],
        Last_Modified_By: session.user.email,
      }))
    );

    // 6. Execute database operations
    await callProcedure("PERFORM_SQL_USER_INFO", [
      "INSERT",
      sqlDataUserInfoTable,
    ]);
    await callProcedure("PERFORM_SQL_USER_TEAM", [
      "INSERT",
      sqlDataUserTeamTable,
    ]);

    return {
      success: true,
      message: "Account created successfully!",
      errors: {},
    };
  } catch (error) {
    console.error("Account creation error:", error);
    return {
      success: false,
      message: "An unexpected error occurred. Please try again.",
      errors: {},
    };
  }
}
