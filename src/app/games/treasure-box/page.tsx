import BackHomeButton from "@/components/backhomebutton";
import TreasureChests from "./components/TreasureChests";
import { getRequiredSession } from "@/lib/session";
import BackButton from "@/components/BackButton";
import { URL } from "@/lib/constants";
import { getAuthHeaders } from "@/lib/serverUtils";

async function TreasureBoxPage() {
  const session = await getRequiredSession();
  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500">You must be logged in to play this game.</p>
      </div>
    );
  }

  const res = await fetch(`${URL}/api/games/treasure-box`, {
    headers: await getAuthHeaders(),
  });
  var treasureKeys = 0;
  if (res.ok) {
    const data = await res.json();
    treasureKeys = data.treasureKeys;
  }

  return (
    <main className="relative min-h-svh overflow-x-hidden overflow-y-auto bg-black">
      <div className="absolute top-4 left-0 right-0 z-10 flex flex-col gap-4 px-4 w-36">
        <BackButton />
        <BackHomeButton />
      </div>
      <div className="">
        <TreasureChests treasureKeys={treasureKeys} />
      </div>
    </main>
  );
}

export default TreasureBoxPage;
