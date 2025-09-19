export const dynamic = 'force-dynamic';

import BackCreateMasterButton from "@/components/backcreatemasterbutton";
import { ItemsProvider } from "./ItemsProvider";
import { URL } from "@/lib/constants";
import { getAuthHeaders } from "@/lib/serverUtils";
import EditItemTable from "./components/EditItemTable";
import { GroupedItem } from "./types";
import { groupItems } from "@/lib/utils";

export default async function ManageItemPage() {
  try {
    const resp = await fetch(`${URL}/api/snowflake/additem?type=getitems`, {
      headers: await getAuthHeaders(),
    });

    if (!resp.ok) {
      console.error("Failed to fetch items");
      throw new Error("Failed to fetch items");
    }

    var { data: items } = await resp.json();
    items = items.map((item: any) => {
      return {
        ...item,
        ITEM_LAST_MODIFIED_DATE: item.LAST_MODIFIED_DATE,
        ITEM_LAST_MODIFIED_BY: item.LAST_MODIFIED_BY,
      };
    });

    // group and sort items
    const grouped = groupItems(items) as Record<string, GroupedItem>;
    const sortedGrouped = Object.fromEntries(
      Object.entries(grouped).sort((a, b) => {
        const aDesc = a[1].ITEM_DESCRIPTION.toLowerCase();
        const bDesc = b[1].ITEM_DESCRIPTION.toLowerCase();
        return aDesc.localeCompare(bDesc);
      })
    );

    return (
      <div className="max-h-screen overflow-y-hidden bg-gradient-to-r from-pink-200 to-yellow-100 p-8">
        <BackCreateMasterButton />
        <div className="flex min-h-screen">
          {/* Left Sidebar */}
          <div className="w-1/10 rounded-lg bg-yellow-50 p-4 border-gray-300 text-center text-2xl">
            <div className="flex flex-col justify-around h-full min-h-screen space-y-6">
              {Array.from({ length: 15 }).map((_, i) => (
                <div key={i}>{["🛒", "💰", "📦", "🧾", "🎁"][i % 5]}</div>
              ))}
            </div>
          </div>

          <div className="flex-1">
            <ItemsProvider items={sortedGrouped}>
              <EditItemTable />
            </ItemsProvider>
            {/* <AddItemsForm email={email} /> */}
          </div>

          {/* Right Sidebar */}
          <div className="w-1/10 rounded-lg bg-yellow-50 p-4 border-gray-300 text-center text-2xl">
            <div className="flex flex-col justify-around h-full min-h-screen space-y-6">
              {Array.from({ length: 15 }).map((_, i) => (
                <div key={i}>{["🛒", "💰", "📦", "🧾", "🎁"][i % 5]}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error fetching items:", error);
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[var(--foreground)]">
          Failed to load items. Please try again later.
        </p>
      </div>
    );
  }
}
