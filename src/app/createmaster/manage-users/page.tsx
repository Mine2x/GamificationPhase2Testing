import BackButton from "@/components/BackButton";
import React from "react";
import AssignUnassignTeamComponent from "./components/AssignUnassignTeam";
import LockUnlockUsersComponent from "./components/LockUnlockUsers";
import { getIsSystemAdmin, getRequiredSession } from "@/lib/session";
import { callProcedure } from "@/lib/snowflake";
import { ManagedUser } from "./types";

// TODO: PUT INSIDE SYSTEM CONSTANTS
const TEAMS_COLOR = [
  { name: "HELLMANN_MDLZ", color: "bg-blue-500" },
  { name: "HELLMANN_TFS", color: "bg-purple-500" },
];

async function ManageUsersPage() {
  const session = await getRequiredSession();
  const isSystemAdmin = await getIsSystemAdmin();

  try {
    const raw = await callProcedure("PERFORM_SQL_USER_INFO", [
      "SELECT",
      JSON.stringify([{ User_Name: "" }]),
    ]);

    const json = Object.values(raw[0])[0] as string;
    const { Success, Error_Message, Result_Data } = JSON.parse(json);
    if (!Success) {
      console.error("User info proc error:", Error_Message);
      throw new Error(Error_Message || "Failed to fetch user data");
    }

    let adminTeams: string[] = [];
    let filteredData = Result_Data.filter(
      (user: ManagedUser) => user.PK != session.user.id
    );

    if (!isSystemAdmin) {
      adminTeams = session.user.teams.map(
        (team: { USER_TEAM_NAME: string; USER_TEAM_USER_NAME: string }) =>
          team.USER_TEAM_NAME
      );
    } else {
      // Get all unique values in USER_TEAMS column
      adminTeams = Result_Data.reduce((acc: string[], user: ManagedUser) => {
        user.USER_TEAMS.forEach((team) => {
          if (!acc.includes(team.USER_TEAM_NAME)) {
            acc.push(team.USER_TEAM_NAME);
          }
        });
        return acc;
      }, []);
    }

    if (!isSystemAdmin) {
      // If not a system admin, filter users by their teams
      filteredData = Result_Data.filter(
        (user: ManagedUser) =>
          // find if intersection between user.USER_TEAMS and adminTeams is not empty
          user.USER_ROLE === "01_USER" &&
          user.USER_TEAMS.some((team) =>
            adminTeams.includes(team.USER_TEAM_NAME)
          )
      );
    }

    return (
      <div className="min-h-screen p-12 flex flex-col gap-12">
        <div className="max-w-5xl mx-auto w-full flex flex-col gap-4">
          <div className="mb-4">
            <BackButton />
          </div>
          <div className="flex w-full items-center justify-between">
            <div>
              <h1
                className="text-3xl font-bold tracking-tight"
                style={{
                  textShadow: "2px 2px 4px var(--foreground-text-shadow)",
                }}
              >
                Manage Users Dashboard
              </h1>
              <p className="text-muted-foreground">
                Change users lock status and their team assignments
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto w-full flex flex-col gap-8">
          <section id="assign-team">
            <AssignUnassignTeamComponent
              user={session.user}
              users={filteredData}
              teamsColor={TEAMS_COLOR}
              adminTeams={session.user.teams} />
          </section>

          <section id="lock-users">
            <LockUnlockUsersComponent users={filteredData} />
          </section>
        </div>
      </div>
    );
  } catch (err: any) {
    console.error(`Error fetching user data:`, err);
    return (
      <div>
        <h2>Error fetching user data</h2>
      </div>
    );
  }
}

export default ManageUsersPage;
