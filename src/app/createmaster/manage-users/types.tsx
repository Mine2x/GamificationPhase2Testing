import { User } from "next-auth";

export interface AssignUnassignTeamComponentProps {
  user: User | null;
  users: ManagedUser[];
  teamsColor: Array<{ name: string; color: string }>;
  adminTeams: Array<{ USER_TEAM_NAME: string; USER_TEAM_USER_NAME: string }>;
}

export interface LockUnlockUsersComponentProps {
  users: ManagedUser[];
}

export type ManagedUser = {
  PK: string;
  USER_NAME: string;
  USER_DESCRIPTION: string;
  USER_SHORT_DESCRIPTION: string;
  AVATAR_FILENAME: string;
  USER_IS_LOCKED: boolean;
  USER_ROLE: string;
  USER_LOCKED_DATE: string | null;
  USER_LOCKED_BY: string;
  USER_TEAMS: Array<{
    USER_TEAM_NAME: string;
    USER_TEAM_USER_NAME: string;
  }>;
  USER_ORGANIZATION_NAME: string;
  USER_LEADERBOARD_IS_INCLUDED: boolean;
};
