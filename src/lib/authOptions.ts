import { compare } from "bcrypt";
import { AuthOptions } from "next-auth";
import { callProcedure } from "./snowflake";
import CredentialsProvider from "next-auth/providers/credentials";
import { formatDateForSnowflake } from "@/components/dateformater";
import { getSystemConstants } from "./constants";

export const authOptions: AuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
  },
  providers: [
    CredentialsProvider({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;

        const raw = await callProcedure("PERFORM_SQL_USER_INFO", [
          "SELECT",
          JSON.stringify([{ User_Name: credentials.email }]),
        ]);

        const json = Object.values(raw[0])[0] as string;
        const { Success, Error_Message, Result_Data } = JSON.parse(json);
        if (!Success) {
          console.error("User info proc error:", Error_Message);
          throw new Error(Error_Message || "Log in failed");
        }

        if (!Array.isArray(Result_Data) || Result_Data.length === 0) {
          console.warn("No user found with the provided email.");
          throw new Error("No user found with the provided email.");
        }

        const user = Result_Data[0];
        const constants = await getSystemConstants();

        // Check if the user is locked
        if (user.USER_IS_LOCKED) {
          throw new Error("User is locked. Please contact admin.");
        }

        // Check how many failed login attempts
        if (
          user.FAILED_LOGIN_COUNT >=
          Number(constants.MAX_FAILED_LOGIN_ATTEMPTS.value) - 1
        ) {
          const date = await formatDateForSnowflake(new Date().toISOString());
          await callProcedure("PERFORM_SQL_USER_INFO", [
            "UPDATE",
            JSON.stringify([
              {
                Pk: user.PK,
                User_Name: user.USER_NAME,
                User_Is_Locked: 1,
                User_Locked_Date: date,
                User_Locked_By: "SYSTEM",
                Last_Modified_By: "SYSTEM",
                Last_Modified_Date: date,
              },
            ]),
          ]);
          throw new Error(
            "Account locked due to too many failed login attempts. Please contact admin."
          );
        }

        // Collect users' teams into an array of objects with the correct shape
        const hash = user.USER_PASSWORD;
        const salted = `${credentials.email}:${credentials.password}`;
        const isValid = await compare(salted, hash);

        if (!isValid) {
          console.warn("Wrong password!");

          // Increment failed login count
          await callProcedure("PERFORM_SQL_USER_INFO", [
            "UPDATE",
            JSON.stringify([
              {
                Pk: user.PK,
                User_Name: user.USER_NAME,
                Failed_Login_Count: user.FAILED_LOGIN_COUNT + 1,
                Last_Modified_By: "SYSTEM",
                Last_Modified_Date: await formatDateForSnowflake(
                  new Date().toISOString()
                ),
              },
            ]),
          ]);

          throw new Error(
            "Wrong password! Attempts left: " +
              (Number(constants.MAX_FAILED_LOGIN_ATTEMPTS.value) -
                user.FAILED_LOGIN_COUNT -
                1)
          );
        }

        // On success, reset password attempts IFF attempts > 0
        if (user.FAILED_LOGIN_COUNT > 0) {
          const resetRaw = await callProcedure("PERFORM_SQL_USER_INFO", [
            "UPDATE",
            JSON.stringify([
              {
                Pk: user.PK,
                User_Name: user.USER_NAME,
                Failed_Login_Count: 0,
                Last_Modified_By: "SYSTEM",
                Last_Modified_Date: await formatDateForSnowflake(
                  new Date().toISOString()
                ),
              },
            ]),
          ]);
          const resetJson = Object.values(resetRaw[0])[0] as string;
          const { Success: resetSuccess, Error_Message: resetError } =
            JSON.parse(resetJson);
          if (!resetSuccess) {
            console.error("Failed to reset login attempts:", resetError);
          }
        }

        return {
          id: user.PK,
          email: user.USER_NAME,
          name: user.USER_DESCRIPTION,
          role: user.USER_ROLE,
          avatarFilename: user.AVATAR_FILENAME,
          teams: user.USER_TEAMS,
        };
      },
    }),
  ],
  pages: {
    signIn: "/auth/signin",
    error: "/auth/signin", // Redirect to sign in page on error
  },
  callbacks: {
    // Add user data to the token
    async jwt({ token, user }) {
      if (user) {
        // Persist the user data to the token.
        return {
          ...token, // Keep the original properties (iat, exp, jti)
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          avatarFilename: user.avatarFilename,
          teams: user.teams,
        };
      }
      return token;
    },
    // Add token data to the session
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.name = token.name;
        session.user.role = token.role;
        session.user.avatarFilename = token.avatarFilename;
        session.user.teams = token.teams;
      }
      return session;
    },
  },
  debug: process.env.NODE_ENV === "development",
};
