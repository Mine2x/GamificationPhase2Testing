import CreateMasterClient from "./components/CreateMasterClient";
import { getRequiredSession } from "@/lib/session";
import BackHomeButton from "@/components/backhomebutton";

export default async function CreateMasterPage() {
  const session = await getRequiredSession();
  const user = session.user;

  return (
    <div className="min-h-screen p-8">
      <BackHomeButton />
      <CreateMasterClient username={user.name} />
    </div>
  );
}
