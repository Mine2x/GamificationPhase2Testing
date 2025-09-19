import { getRequiredSession } from "@/lib/session";
import { callProcedure } from "@/lib/snowflake";
import { NextResponse } from "next/server";

interface AssignTeamsRequestBody {
  userName: string;
  originalTeams: string[];
  selectedTeams: string[];
  teamUsernames: Record<string, string>;
}

export async function POST(request: Request) {
  const session = await getRequiredSession();

  try {
    const body: AssignTeamsRequestBody = await request.json();
    if (
      !body.userName ||
      !body.originalTeams ||
      !body.selectedTeams ||
      !body.teamUsernames
    ) {
      return NextResponse.json(
        { error: "Invalid request data" },
        { status: 400 }
      );
    }

    const { userName, originalTeams, selectedTeams, teamUsernames } = body;

    // Enforce business rule: A user must be assigned to at least one team.
    if (selectedTeams.length === 0) {
      return NextResponse.json(
        { message: "A user must be assigned to at least one team." },
        { status: 400 }
      );
    }

    // Using Sets for O(1) average time complexity lookups is much faster than nested loops.
    const originalTeamsSet = new Set(originalTeams);
    const selectedTeamsSet = new Set(selectedTeams);

    // Find teams that were in the original set but not in the new set.
    const teamsToDelete: string[] = originalTeams.filter(
      (team) => !selectedTeamsSet.has(team)
    );

    // Find teams that are in the new set but were not in the original set.
    const teamsToInsert: string[] = selectedTeams.filter(
      (team) => !originalTeamsSet.has(team)
    );

    // If there are no changes, we can return early to prevent unnecessary database calls.
    if (teamsToDelete.length === 0 && teamsToInsert.length === 0) {
      return NextResponse.json(
        { message: "No changes detected." },
        { status: 200 }
      );
    }

    // ==== Prepare payloads for Snowflake procedure ====
    // payload for deleting the unassigned teams.
    const deletePayload = teamsToDelete.map((teamName) => ({
      User_Name: userName,
      User_Team_Name: teamName,
      Last_Modified_By: session.user.name,
    }));

    // payload for inserting the newly assigned teams.
    const insertPayload = teamsToInsert.map((teamName) => ({
      User_Name: userName,
      User_Team_Name: teamName,
      User_Team_User_Name: teamUsernames[teamName] || "",
      Last_Modified_By: session.user.name,
    }));

    // safer to perform deletions first
    if (deletePayload.length > 0) {
      const deleteRaw = await callProcedure("PERFORM_SQL_USER_TEAM", [
        "DELETE",
        JSON.stringify(deletePayload),
      ]);

      const deleteJson = Object.values(deleteRaw[0])[0] as string;
      const { Success, Error_Message } = JSON.parse(deleteJson);
      if (!Success) {
        return NextResponse.json(
          { error: Error_Message || "Failed to delete user teams" },
          { status: 400 }
        );
      }
    }

    // Now perform insertions
    if (insertPayload.length > 0) {
      const insertRaw = await callProcedure("PERFORM_SQL_USER_TEAM", [
        "INSERT",
        JSON.stringify(insertPayload),
      ]);
      const insertJson = Object.values(insertRaw[0])[0] as string;
      const { Success, Error_Message } = JSON.parse(insertJson);
      if (!Success) {
        return NextResponse.json(
          {
            error: Error_Message || "Failed to insert user teams",
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { message: "User teams updated successfully" },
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
