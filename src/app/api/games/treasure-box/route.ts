import { NextResponse } from "next/server";
import { getRequiredSession } from "@/lib/session";
import { callProcedure } from "@/lib/snowflake";
import { getSystemConstants, URL } from "@/lib/constants";
import { pickWeightedRandom } from "@/lib/utils";
import { revalidateTag } from "next/cache";
import { getGameKeys } from "@/lib/serverUtils";

// Define the possible prizes (with interface)
interface prizeStruc {
  quantity: number;
  item_name: string;
  display_name: string;
  weightage: number;
  imageName: string;
}

// Pull prize data from db
async function getTreasurePrizeArray(): Promise<prizeStruc[]> {
  let data = await getSystemConstants();
  const prizeList: prizeStruc[] = [];

  // Loop through keys of the object and check for TREASURE_PRIZE_* pattern
  for (let i = 1; i <= 3; i++) {
    const itemName = data[`TREASURE_PRIZE_ITEM_NAME_0${i}`].value;
    const quantity = data[`TREASURE_PRIZE_QUANTITY_0${i}`].value;
    const displayName = data[`TREASURE_PRIZE_DISPLAY_NAME_0${i}`].value;
    const weightage = data[`TREASURE_PRIZE_WEIGHTAGE_0${i}`].value;
    const imageName = data[`TREASURE_PRIZE_FILENAME_0${i}`].value;

    // Only push to list if all necessary values exist
    if (itemName && quantity && displayName && weightage) {
      prizeList.push({
        item_name: String(itemName),
        quantity: Number(quantity),
        display_name: String(displayName),
        weightage: Number(weightage),
        imageName: String(imageName),
      });
    }
  }
  return prizeList;
}

// Randomly generate a prize, return index
function selectPrizeIndex(prizes: prizeStruc[]): number {
  // Create weights object for pickWeightedRandom
  const baseWeights = prizes.map((i) => i.weightage);
  const cumulativeWeights = [...baseWeights];
  for (let i = 1; i < baseWeights.length; i++) {
    cumulativeWeights[i] += cumulativeWeights[i - 1];
  }

  return pickWeightedRandom(cumulativeWeights);
}

// Shuffle list of prizes such that the selected prize is in the chest the user clicked on
function shuffleArrayWithFixedSpot(
  array: Array<any>,
  playerPrize: string,
  chosenBoxIndex: number
) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)); // Pick a random index from 0 to i
    [array[i], array[j]] = [array[j], array[i]]; // Swap elements
  }
  var originalIndex = array.findIndex(
    (prize) => prize.display_name === playerPrize
  );
  if (originalIndex !== -1 && originalIndex !== chosenBoxIndex) {
    let temp = array[originalIndex];
    array[originalIndex] = array[chosenBoxIndex];
    array[chosenBoxIndex] = temp;
  }
  return array;
}

export async function GET() {
  try {
    // Clear cache so getGameKeys calls USER_INVENTORY proc to get current SPIN_KEY count
    revalidateTag("game-keys");
    const { treasureKeys } = await getGameKeys();

    // Return it for UI
    return NextResponse.json({ treasureKeys }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getRequiredSession();
    const email = session?.user?.email;
    if (!email) {
      return NextResponse.json(
        { error: "User not logged in" },
        { status: 400 }
      );
    }

    getTreasurePrizeArray();

    revalidateTag("game-keys");
    const { treasureKeys } = await getGameKeys(true);

    const treasureKeyQuantity = treasureKeys;

    // no keys
    if (treasureKeyQuantity <= 0) {
      return NextResponse.json({ error: "Out of Keys" }, { status: 400 });
    }

    // has enough keys
    // check input
    const { chosenBoxIndex } = await request.json();

    if (
      typeof chosenBoxIndex !== "number" ||
      chosenBoxIndex < 0 ||
      chosenBoxIndex > 2
    ) {
      return NextResponse.json(
        { error: "Invalid Box Selection" },
        { status: 400 }
      );
    }

    const prizePool: prizeStruc[] = await getTreasurePrizeArray();

    // Pick the prize
    var prizeIndex = selectPrizeIndex(prizePool);
    if (prizeIndex == -1) {
      return NextResponse.json({ error: "Prize Array Error" }, { status: 400 });
    }

    const playerPrize = prizePool[prizeIndex];
    const playerPrizeString = playerPrize.display_name;

    // Shuffle the array while ensuring the prize is in the spot that the user picked
    var allPrizes = prizePool;
    allPrizes = shuffleArrayWithFixedSpot(
      allPrizes,
      playerPrizeString,
      chosenBoxIndex
    );
    const allPrizesString = allPrizes.map((p: prizeStruc) => p.display_name);
    const allPrizesImageName = allPrizes.map((p: prizeStruc) => p.imageName);

    // snowflake call to deduct key and add prize
    const proc = "PERFORM_SQL_USER_INVENTORY_DETAILS";
    const treasureData = [
      {
        User_Name: email,
        Item_Quantity: -1,
        Item_Name: "TREASURE_KEY",
        Transaction_Details: "TREASURE_BOX_GAME",
      },
      {
        User_Name: email,
        Item_Quantity: playerPrize.quantity,
        Item_Name: playerPrize.item_name,
        Transaction_Details: "TREASURE_BOX_GAME",
      },
    ];
    callProcedure(proc, ["INSERT", JSON.stringify(treasureData)]);

    // refresh cache again
    revalidateTag("game-keys");
    await getGameKeys(true);

    // Return the prize for the chosen box and the full list for reveal
    return NextResponse.json({
      playerPrizeString,
      allPrizesString,
      allPrizesImageName,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
