import { getRequiredSession } from "@/lib/session";
import ProfileDetails from "./ProfileDetails";
import BackHomeButton from "@/components/backhomebutton";
import { URL } from "@/lib/constants";
import { getAuthHeaders } from "@/lib/serverUtils";

export default async function ProfilePage() {
  const session = await getRequiredSession();
  const data = await fetch(`${URL}/api/snowflake/profile?type=profile`, {
    headers: await getAuthHeaders(),
  });
  const res = await data.json();
  const profileData = JSON.parse(res.data).Result_Data[0] || {};

  return (
    <div className="p-6 bg-[#eed5f5]">
      {/*Back Button*/}
      <div className="relative z-50">
        <BackHomeButton />
      </div>
      <h1 className="text-2xl font-bold my-4 text-gray-600">
        Welcome to your profile, {session.user?.name}!
      </h1>
      <ProfileDetails data={profileData} />
    </div>
  );
}
