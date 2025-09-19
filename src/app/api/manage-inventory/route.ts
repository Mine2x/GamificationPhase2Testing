import { reduceUserInventory } from "@/app/createmaster/manage-inventory/types";
import { Item } from "@/types/item";
import { authOptions } from "@/lib/authOptions";
import { callProcedure } from "@/lib/snowflake";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const userInventoryRaw = await callProcedure("PERFORM_SQL_USER_INVENTORY", [
      "SELECT",
      JSON.stringify([{}]),
    ]);

    const userInventoryJson = Object.values(userInventoryRaw[0])[0] as string;
    const {
      Success: userInventorySuccess,
      Error_Message: userInventoryError,
      Result_Data: userInventoryResult,
    } = JSON.parse(userInventoryJson);
    if (!userInventorySuccess) {
      console.error("User inventory proc error:", userInventoryError);
      throw new Error(
        userInventoryError || "Failed to fetch user inventory data"
      );
    }

    const userInventoryData = reduceUserInventory(userInventoryResult);

    const allItemsRaw = await callProcedure("PERFORM_SQL_ITEM_INFO", [
      "SELECT",
      JSON.stringify([{}]),
    ]);

    const allItemsJson = Object.values(allItemsRaw[0])[0] as string;
    const {
      Success: allItemsSuccess,
      Error_Message: allItemsError,
      Result_Data: allItemsResult,
    } = JSON.parse(allItemsJson);
    if (!allItemsSuccess) {
      console.error("All items proc error:", allItemsError);
      throw new Error(allItemsError || "Failed to fetch all items data");
    }

    // group items with the same ITEM_NAME
    const allItemsData: Item[] = allItemsResult
      .reduce((acc: Item[], item: any) => {
        const existingItem = acc.find((i) => i.ITEM_NAME === item.ITEM_NAME);
        if (!existingItem) {
          // Add ITEM_LAST_MODIFIED_DATE to item object
          item.ITEM_LAST_MODIFIED_DATE = item.LAST_MODIFIED_DATE;
          acc.push(item);
        }

        return acc;
      }, [] as Item[])
      .sort((a: Item, b: Item) => a.ITEM_NAME.localeCompare(b.ITEM_NAME));

    return NextResponse.json({
      success: true,
      data: {
        allItemsData,
        userInventoryData,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: `Internal server error: ${error}` },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const {
      userEmail,
      changes,
    }: {
      userEmail: string;
      changes: {
        oldQuantities: Record<string, number>;
        newQuantities: Record<string, number>;
        lastModifiedDates: Record<string, string>;
      };
    } = await request.json();

    // ==== OPTIMISTIC LOCKING (MUTEX) ====
    // Since user inventory insert statements do not have mutex check, need to check with user inventory directly

    // Create payload based on which quantities have changed
    const sqlData = Object.entries(changes.newQuantities)
      .map(([itemName, newQuantity]) => {
        const oldQuantity = changes.oldQuantities[itemName] || 0;
        return {
          User_Name: userEmail,
          Item_Name: itemName,
          Item_Quantity: newQuantity - oldQuantity, // Calculate the difference
          Transaction_Details: "SYSTEM_ADMIN_UPDATE",
          Last_Modified_By: session.user.email,
          Interim_Last_Modified_Date: changes.lastModifiedDates[itemName],
          System_Admin_Insert: 1,
        };
      })
      .filter((item) => item.Item_Quantity !== 0); // Only include items with changes

    // Find last modified date of all of user's items
    const lastModifiedRaw = await callProcedure("PERFORM_SQL_USER_INVENTORY", [
      "SELECT",
      JSON.stringify([{ User_Name: userEmail }]),
    ]);
    const lastModifiedJson = Object.values(lastModifiedRaw[0])[0] as string;
    const {
      Success: lastModifiedSuccess,
      Error_Message: lastModifiedError,
      Result_Data: lastModifiedData,
    } = JSON.parse(lastModifiedJson);
    if (!lastModifiedSuccess) {
      console.error("Last modified date proc error:", lastModifiedError);
      throw new Error(
        lastModifiedError || "Failed to fetch last modified date"
      );
    }

    // Compare last modified dates
    const hasConflicts = sqlData.some((item: any) => {
      const dbItem = lastModifiedData.find(
        (i: any) => i.ITEM_NAME === item.Item_Name
      );

      // If the item doesn't exist in the user's inventory yet, it's a new assignment.
      // No conflict is possible for a new item.
      if (!dbItem) {
        return false;
      }

      const dbDate = new Date(dbItem.LAST_MODIFIED_DATE);
      const clientDate = new Date(item.Interim_Last_Modified_Date);

      // Check if dates are valid before comparing
      if (isNaN(dbDate.getTime()) || isNaN(clientDate.getTime())) {
        console.error("Invalid date format encountered during conflict check");
        return true; // Treat invalid dates as a conflict to be safe
      }

      // Compare the time in milliseconds. This is the correct way to check.
      return dbDate.getTime() !== clientDate.getTime();
    });

    if (hasConflicts) {
      console.error(
        "Inventory update conflict detected. Refresh the page and try again."
      );
      throw new Error(
        "Inventory update conflict detected. Refresh the page and try again."
      );
    }

    // ==== UPDATE USER INVENTORY DETAILS ====
    // Call the procedure to update the item quantity
    const updateResult = await callProcedure(
      "PERFORM_SQL_USER_INVENTORY_DETAILS",
      ["INSERT", JSON.stringify(sqlData)]
    );

    const updateJson = Object.values(updateResult[0])[0] as string;
    const {
      Success: updateSuccess,
      Error_Message: updateError,
      Result_Data: updatedInventoryData,
    } = JSON.parse(updateJson);
    if (!updateSuccess) {
      console.error("Update item proc error:", updateError);
      throw new Error(updateError || "Failed to update item");
    }

    return NextResponse.json(
      { success: true, data: updatedInventoryData },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: `Internal server error: ${error}` },
      { status: 500 }
    );
  }
}
