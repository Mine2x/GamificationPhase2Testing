import { getRequiredSession } from "@/lib/session";
import BackCreateMasterButton from "@/components/backcreatemasterbutton";
import { cookies } from "next/headers";
import LeaderboardForm from "./addleaderboard";
import { URL } from "@/lib/constants";

export default async function CreateMasterPage() {
  const session = await getRequiredSession();
  const email = session.user.email;
  const cookieStore = await cookies();

  //reward options
  const rRes = await fetch(
    URL + "/api/snowflake/addleaderboard?type=getreward",
    {
      headers: { cookie: cookieStore.toString() },
    }
  );

  const rJson = await rRes.json();
  const parsedrData = JSON.parse(rJson.data);
  const rawrData: { LEADERBOARD_REWARD_NAME: string }[] =
    parsedrData.Result_Data || [];
  const rewardOptions = [
    ...new Set(rawrData.map((item) => item.LEADERBOARD_REWARD_NAME)),
  ];

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-500 to-yellow-200 p-8">
      <BackCreateMasterButton />
      <LeaderboardForm email={email} rewardOptions={rewardOptions} />
    </div>
  );
}
