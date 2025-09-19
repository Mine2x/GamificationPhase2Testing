import { getRequiredSession } from "@/lib/session";
import LeaderboardContainer from "./components/LeaderboardContainer";
import { getSystemConstants, URL } from "@/lib/constants";
import { organizeLeaderboardData } from "@/lib/utils";
import { getAuthHeaders } from "@/lib/serverUtils";
import BackHomeButton from "@/components/backhomebutton";

export default async function LeaderboardPage() {
  const session = await getRequiredSession();
  const constants = await getSystemConstants();

  // Return early if no session
  if (!session || !session.user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl text-muted-foreground">
          Please sign in to view the leaderboard.
        </h1>
      </div>
    );
  }

  const res = await fetch(`${URL}/api/leaderboard?type=get_all`, {
    headers: await getAuthHeaders(),
    next: { revalidate: 60 * 60 }, // Cache for 1 hour
  }); // keep cache since updates to leaderboard are infrequent

  const json = await res.json();
  const raw: any[] = json.data;

  if (!raw) {
    return <div>Failed to load any data</div>;
  }

  const { setMonths, setLeaderboardNames, setTeams, data } =
    organizeLeaderboardData(constants, raw, session);
  const months = [...setMonths].sort();
  const teams = [...setTeams].sort();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-600 to-indigo-900 p-6">
      <BackHomeButton className="absolute top-4 left-4" />
      <div className="px-16 mx-auto">
        <LeaderboardContainer
          user={session.user}
          data={data}
          months={months}
          leaderboardNames={[...setLeaderboardNames]}
          teams={teams}
        />
      </div>
    </div>
  );
}
