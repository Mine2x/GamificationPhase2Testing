import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "./authOptions";
import { getSystemConstants } from "./constants";
import { headers } from "next/headers";
import { Session } from "next-auth";

/**
 * A helper function to get the current session, or redirect to the sign-in page if it doesn't exist.
 * This is a server-only function.
 */
export async function getRequiredSession(): Promise<Session> {
  const session = await getServerSession(authOptions);

  // Only redirect if not an API route
  if (!session) {
    const headersList = await headers();
    const url = headersList.get("x-url") || "";
    if (!url.includes("/api/")) {
      redirect("/auth/signin");
    }
    throw new Error("Unauthorized");
  }

  return session;
}

export const getIsSystemAdmin = async () => {
  const session = await getServerSession(authOptions);
  const constants = await getSystemConstants();

  return [constants.ROLE_MAP_SYSTEM_ADMIN.value].includes(session?.user?.role);
};

export const getIsAdmin = async () => {
  const session = await getServerSession(authOptions);
  const constants = await getSystemConstants();

  return [
    constants.ROLE_MAP_SYSTEM_ADMIN.value,
    constants.ROLE_MAP_LOCAL_ADMIN.value,
  ].includes(session?.user?.role);
};
