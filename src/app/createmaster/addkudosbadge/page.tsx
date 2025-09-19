import { getRequiredSession } from "@/lib/session";
import BackCreateMasterButton from "@/components/backcreatemasterbutton";
import { URL } from "@/lib/constants";
import AddKudoBadgeForm from "./addkudosbadge";
import { cookies } from "next/headers";

export type Badge = {
  KUDOS_BADGE_COLOR: string;
  KUDOS_BADGE_DESCRIPTION: string;
  KUDOS_BADGE_NAME: string;
  BADGE_IS_ACTIVE: boolean;
  LAST_MODIFIED_DATE: string;
  LAST_MODIFIED_BY: string;
};

export default async function AddKudoBadgePage() {
  const session = await getRequiredSession();
  const cookieStore = await cookies();
  const cookieHeaders = {
    cookie: cookieStore.toString(),
    "Content-Type": "application/json",
  };
  const email = session.user.email;
  let allBadges = [];
  try {
    const allBadgesRes = await fetch(
      `${URL}/api/snowflake/ideaboard?type=getallbadges`,
      {
        method: "POST",
        headers: cookieHeaders,
        body: JSON.stringify({
          SqlData: [{}],
        }),
      }
    );
    const allBadgesResJson = await allBadgesRes.json();
    allBadges = allBadgesResJson.data.sort(
      (
        a: { KUDOS_BADGE_DESCRIPTION: string },
        b: { KUDOS_BADGE_DESCRIPTION: any }
      ) => a.KUDOS_BADGE_DESCRIPTION.localeCompare(b.KUDOS_BADGE_DESCRIPTION)
    );
  } catch (error) {
    console.error("error fetching data: ", error);
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-yellow-100 via-orange-100 to-pink-100 p-8">
      <BackCreateMasterButton />
      <div className="flex min-h-screen">
        {/* Left Sidebar */}
        <div className="w-1/6 bg-yellow-50 p-4 border-r border-gray-300 text-center text-2xl">
          <div className="flex flex-col justify-around h-full min-h-screen space-y-6">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i}>{["🏆", "⭐", "👏", "🎉", "🥇"][i % 5]}</div>
            ))}
          </div>
        </div>

        <div className="flex-1">
          <AddKudoBadgeForm badgeList={allBadges} useremail={email} />
        </div>

        {/* Right Sidebar */}
        <div className="w-1/6 bg-yellow-50 p-4 border-r border-gray-300 text-center text-2xl">
          <div className="flex flex-col justify-around h-full min-h-screen space-y-6">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i}>{["🏆", "⭐", "👏", "🎉", "🥇"][i % 5]}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
