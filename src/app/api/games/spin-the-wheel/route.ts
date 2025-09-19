import { NextResponse } from "next/server";
import { callProcedure } from "@/lib/snowflake";
import { getRequiredSession } from "@/lib/session";
import { pickWeightedRandom } from "@/lib/utils";
import { buildSpinData } from "@/app/games/spin-the-wheel/components/spinData";
import { getGameKeys } from "@/lib/serverUtils";
import { revalidateTag } from "next/cache";

export async function GET() {
  try {
    // Clear cache so getGameKeys calls USER_INVENTORY proc to get current SPIN_KEY count
    revalidateTag("game-keys");
    const { spinKeys } = await getGameKeys();

    // Return it for UI
    return NextResponse.json({ spinKeys }, { status: 200 });
  } catch (err: any) {
    console.error("Error in GET /api/games/spin-the-wheel:", err);
    return NextResponse.json(
      { error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}

export async function POST() {
  const session = await getRequiredSession();
  const userEmail = session?.user?.email;
  const { datasetValues, cumulativeWeights } = await buildSpinData();

  if (!userEmail) {
    return NextResponse.json({ error: "User not logged in" }, { status: 400 });
  }

  try {
    // Revalidate cache to ensure we get the latest SPIN_KEY count
    revalidateTag("game-keys");
    const { spinKeys: currentSpinKeyQty } = await getGameKeys();

    // Check balance
    if (currentSpinKeyQty < 1) {
      return NextResponse.json(
        { success: false, error: "Not enough spin keys", currentSpinKeyQty },
        { status: 400 }
      );
    }

    // ============
    // Sufficient keys: Make one atomic "deduct + award" API call
    // ============
    const winnerIndex = pickWeightedRandom(cumulativeWeights);
    const prize = datasetValues[winnerIndex];
    const detailsPayload = [
      {
        User_Name: userEmail,
        Item_Name: "SPIN_KEY",
        Item_Quantity: -1,
        Transaction_Details: "SPIN_THE_WHEEL",
      },
      // only award if non-empty
      ...(prize.type !== "EMPTY"
        ? [
            {
              User_Name: userEmail,
              Item_Name: prize.dbName,
              Item_Quantity: prize.quantity,
              Transaction_Details: "SPIN_THE_WHEEL",
            },
          ]
        : []),
    ];

    const insertRaw = await callProcedure(
      "PERFORM_SQL_USER_INVENTORY_DETAILS",
      ["INSERT", JSON.stringify(detailsPayload)]
    );

    const insertJson = Object.values(insertRaw[0])[0] as string;
    const { Success, Error_Message } = JSON.parse(insertJson);
    if (!Success) {
      console.error("InventoryDetails error:", Error_Message);
      return NextResponse.json({ error: Error_Message }, { status: 500 });
    }

    // ============
    // Fetch the up‐to‐date SPIN_KEY balance AND update cache
    // Fetching again to prevent certain race conditions on multiple tabs
    // ============
    revalidateTag("game-keys");
    const { spinKeys: remainingSpinKeyQty } = await getGameKeys();

    // Return everything the UI needs
    return NextResponse.json(
      {
        remainingSpinKeyQty,
        winnerIndex,
        reward: prize.type === "EMPTY" ? null : prize,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("Error in /api/games/spin-the-wheel:", err);
    return NextResponse.json(
      { error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}
