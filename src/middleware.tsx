import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

// Define protected routes with their protected methods
// Format: '/route/path': ['METHOD1', 'METHOD2']
const protectedRoutes = {
  "/api/constants": ["PUT", "POST", "DELETE"],
};

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const method = req.method;

  // Check if authentication is required
  let authRequired = false;

  // Check route-specific method protection
  if (Object.keys(protectedRoutes).some((route) => path.startsWith(route))) {
    for (const [route, protectedMethods] of Object.entries(protectedRoutes)) {
      if (path.startsWith(route) && protectedMethods.includes(method)) {
        authRequired = true;
        break;
      }
    }
  } else {
    // Default protect all other routes in matcher
    authRequired = true;
  }

  // Verify token if authentication is required
  if (authRequired) {
    // This properly verifies the JWT token is valid
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  return NextResponse.next();
}

// Keep your existing matcher config
export const config = {
  matcher: [
    // To protect pages, use getRequiredSession!
    // API
    "/api/assets/upload",
    "/api/constants",
    "/api/constants/(.*)",
    "/api/emails",
    "/api/games",
    "/api/games/(.*)",
    "/api/leaderboard",
    "/api/manage-inventory",
    "/api/manage-users",
    "/api/snowflake/additem",
    "/api/snowflake/addleaderboard",
    "/api/snowflake/addreward",
    "/api/snowflake/addteam",
    "/api/snowflake/ideaboard",
    "/api/snowflake/manageavatar",
    "/api/snowflake/marketplace",
    "/api/snowflake/profile",
  ],
};
