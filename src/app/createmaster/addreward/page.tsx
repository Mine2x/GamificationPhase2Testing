import { getRequiredSession } from "@/lib/session";
import BackCreateMasterButton from "@/components/backcreatemasterbutton";
import { cookies } from "next/headers";
import LeaderboardRewards from "./addreward";
import { URL } from "@/lib/constants";

export default async function CreateMasterPage() {
  const session = await getRequiredSession();
  const email = session.user.email;
  const cookieStore = await cookies();

  //item options
  const rRes = await fetch(URL + "/api/snowflake/addreward?type=getitem", {
    headers: { cookie: cookieStore.toString() },
  });

  const Json = await rRes.json();
  const parsedData = JSON.parse(Json.data);
  const rawData: { ITEM_NAME: string }[] = parsedData.Result_Data || [];
  const itemOptions = [...new Set(rawData.map((item) => item.ITEM_NAME))];

  return (
    <div className="min-h-screen bg-gradient-to-r from-orange-500 to-blue-500 p-8">
      <BackCreateMasterButton />
      <LeaderboardRewards email={email} itemOptions={itemOptions} />
    </div>
  );
}
