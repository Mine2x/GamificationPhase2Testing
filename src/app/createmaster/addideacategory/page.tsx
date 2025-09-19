import { getRequiredSession } from "@/lib/session";
import BackCreateMasterButton from "@/components/backcreatemasterbutton";
import { URL } from "@/lib/constants";
import AddIdeaCategoryForm from "./addideacategory";
import { cookies } from "next/headers";

export type Category = {
  CATEGORY_NAME: string;
  CATEGORY_DESCRIPTION: string;
  CATEGORY_ICON: string;
  CATEGORY_COLOR: string;
  CATEGORY_IS_ACTIVE: boolean;
  LAST_MODIFIED_DATE: string;
  LAST_MODIFIED_BY: string;
};

export default async function AddIdeaCategoryPage() {
  const session = await getRequiredSession();
  const cookieStore = await cookies();
  const cookieHeaders = {
    cookie: cookieStore.toString(),
    "Content-Type": "application/json",
  };
  const email = session.user.email;
  let ideaCat = [];
  try {
    const ideaCatRes = await fetch(
      `${URL}/api/snowflake/ideaboard?type=getideacat`,
      {
        method: "POST",
        headers: cookieHeaders,
        body: JSON.stringify({
          SqlData: [{ Category_Name: "%" }],
        }),
      }
    );
    const ideaCatResJson = await ideaCatRes.json();
    // sort idea cat before passing
    ideaCat = ideaCatResJson.data.sort(
      (a: { CATEGORY_DESCRIPTION: string }, b: { CATEGORY_DESCRIPTION: any }) =>
        a.CATEGORY_DESCRIPTION.localeCompare(b.CATEGORY_DESCRIPTION)
    );
  } catch (error) {
    console.error("error fetching data: ", error);
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-100 via-purple-100 to-blue-50 p-8">
      <BackCreateMasterButton />
      <div className="flex min-h-screen">
        {/* Left Sidebar */}
        <div className="w-1/6 bg-blue-50 p-4 border-r border-gray-300 text-center text-2xl">
          <div className="flex flex-col justify-around h-full min-h-screen space-y-6">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i}>{["💡", "🧠", "📝", "📚", "🔍"][i % 5]}</div>
            ))}
          </div>
        </div>

        <div className="flex-1">
          <AddIdeaCategoryForm categoryList={ideaCat} useremail={email} />
        </div>

        {/* Right Sidebar */}
        <div className="w-1/6 bg-blue-50 p-4 border-r border-gray-300 text-center text-2xl">
          <div className="flex flex-col justify-around h-full min-h-screen space-y-6">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i}>{["💡", "🧠", "📝", "📚", "🔍"][i % 5]}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
