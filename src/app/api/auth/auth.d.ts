import "next-auth";
import "next-auth/jwt";

interface Team {
  USER_TEAM_NAME: string;
  USER_TEAM_USER_NAME: string;
}

declare module "next-auth" {
  /**
   * Extends the built-in session.user type to include the 'id' property.
   */
  interface Session {
    user: {
      id: string;
      role: string;
      avatarFilename: string;
      teams: Team[];
    } & DefaultSession["user"];
  }

  /**
   * Extends the built-in user type.
   */
  interface User {
    id: string;
    role: string;
    avatarFilename: string;
    teams: Team[];
  }
}

declare module "next-auth/jwt" {
  /**
   * Extends the built-in JWT type.
   */
  interface JWT {
    id: string;
    role: string;
    avatarFilename: string;
    teams: Team[];
  }
}
