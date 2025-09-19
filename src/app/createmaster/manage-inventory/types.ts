import { Item } from "@/types/item";

export type UserInventoryItem = Item & {
  ITEM_QUANTITY: number;
  USER_ITEM_LAST_MODIFIED_DATE: string;
};

export type UserInventoryData = {
  USER_NAME: string; // email
  USER_DESCRIPTION: string;
  USER_SHORT_DESCRIPTION: string;
  USER_IS_LOCKED: boolean;
  USER_ITEMS: Array<UserInventoryItem>;
};

export interface AddItemModalProps {
  loading: boolean;
  isOpen: boolean;
  onCloseAction: () => void;
  users: UserInventoryData[];
  allItems: Item[];
  onAssignAction: (
    userEmail: string,
    changedItems: {
      oldQuantities: Record<string, number>;
      newQuantities: Record<string, number>;
      lastModifiedDates: Record<string, string>;
    }
  ) => void;
}

export interface InventoryModalProps {
  loading: boolean;
  isOpen: boolean;
  onCloseAction: () => void;
  user: UserInventoryData | null;
  onSaveChangesAction: (
    userEmail: string,
    changedItems: {
      oldQuantities: Record<string, number>;
      newQuantities: Record<string, number>;
      lastModifiedDates: Record<string, string>;
    }
  ) => void;
}

export function reduceUserInventory(rawData: any[]): UserInventoryData[] {
  try {
    return rawData
      .reduce((acc: UserInventoryData[], item: any) => {
        const existingUser = acc.find(
          (user) => user.USER_NAME === item.USER_NAME
        );

        if (existingUser) {
          existingUser.USER_ITEMS.push({
            ITEM_ID: item.ITEM_ID,
            ITEM_NAME: item.ITEM_NAME,
            ITEM_DESCRIPTION: item.ITEM_DESCRIPTION,
            ITEM_QUANTITY: item.ITEM_QUANTITY,
            ITEM_MARKET_ITEM_NAME: item.ITEM_MARKET_ITEM_NAME,
            ITEM_MARKET_VALUE: item.ITEM_MARKET_VALUE,
            ITEM_FILENAME: item.ITEM_FILENAME,
            ITEM_TYPE: item.ITEM_TYPE,
            ITEM_IS_ACTIVE: item.ITEM_IS_ACTIVE,
            USER_ITEM_LAST_MODIFIED_DATE: item.LAST_MODIFIED_DATE,
            ITEM_LAST_MODIFIED_DATE: item.ITEM_LAST_MODIFIED_DATE,
            ITEM_LAST_MODIFIED_BY: item.ITEM_LAST_MODIFIED_BY,
          });
        } else {
          acc.push({
            USER_NAME: item.USER_NAME,
            USER_DESCRIPTION: item.USER_DESCRIPTION,
            USER_SHORT_DESCRIPTION: item.USER_SHORT_DESCRIPTION,
            USER_IS_LOCKED: item.USER_IS_LOCKED,
            USER_ITEMS: [
              {
                ITEM_ID: item.ITEM_ID,
                ITEM_NAME: item.ITEM_NAME,
                ITEM_DESCRIPTION: item.ITEM_DESCRIPTION,
                ITEM_FILENAME: item.ITEM_FILENAME,
                ITEM_TYPE: item.ITEM_TYPE,
                ITEM_IS_ACTIVE: item.ITEM_IS_ACTIVE,
                ITEM_QUANTITY: item.ITEM_QUANTITY,
                ITEM_MARKET_VALUE: item.ITEM_MARKET_VALUE,
                ITEM_MARKET_ITEM_NAME: item.ITEM_MARKET_ITEM_NAME,
                USER_ITEM_LAST_MODIFIED_DATE: item.LAST_MODIFIED_DATE,
                ITEM_LAST_MODIFIED_DATE: item.ITEM_LAST_MODIFIED_DATE,
                ITEM_LAST_MODIFIED_BY: item.ITEM_LAST_MODIFIED_BY,
              },
            ],
          });
        }

        return acc;
      }, [] as UserInventoryData[])
      .sort((a, b) => a.USER_NAME.localeCompare(b.USER_NAME));
  } catch (error) {
    console.error("Error processing user inventory data:", error);
    return [];
  }
}

export interface ImageDialogProps {
  isOpen: boolean;
  onClose: () => void;
  filename: string;
  dir: string;
  alt: string;
  refreshTrigger?: number;
}
