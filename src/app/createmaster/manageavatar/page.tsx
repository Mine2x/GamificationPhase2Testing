import { getRequiredSession } from "@/lib/session";
import BackCreateMasterButton from "@/components/backcreatemasterbutton";
import ManageAvatar from "./manageavatar";

export default async function CreateMasterPage() {
  const session = await getRequiredSession();

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-100 to-green-100 p-8">
      <BackCreateMasterButton />
      <div className="flex min-h-screen">
        {/* Left Sidebar */}
        <div className="w-1/8 green-100 p-4 border-r border-gray-300 text-center text-2xl">
          <div className="flex flex-col justify-around h-full min-h-screen space-y-6">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i}>{["😀", "💀", "🐱", "👽", "🤖"][i % 5]}</div>
            ))}
          </div>
        </div>

        <div className="flex-1">
          <ManageAvatar />
        </div>

        {/* Right Sidebar */}
        <div className="w-1/8 bg-green-100 p-4 border-r border-gray-300 text-center text-2xl">
          <div className="flex flex-col justify-around h-full min-h-screen space-y-6">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i}>{["😀", "💀", "🐱", "👽", "🤖"][i % 5]}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
