import AddTeamPage from "./addteam";
import { getRequiredSession } from "@/lib/session";
import BackCreateMasterButton from "@/components/backcreatemasterbutton";

export default async function CreateMasterPage() {
  const session = await getRequiredSession();
  const email = session.user.email;

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-200 to-blue-200 p-8">
      <BackCreateMasterButton />
      <AddTeamPage email={email} />
    </div>
  );
}
