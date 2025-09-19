import z from "zod";

export interface ItemRecord {
  ITEM_ID: string;
  ITEM_MARKET_ITEM_NAME: string;
  ITEM_MARKET_VALUE: number;
  ITEM_LAST_MODIFIED_DATE: string; // or Date if it's a JS Date object
  ITEM_LAST_MODIFIED_BY: string;
}

export type GroupedItem = {
  ITEM_NAME: string;
  ITEM_DESCRIPTION: string;
  ITEM_TYPE: string;
  ITEM_FILENAME: string;
  ITEM_IS_ACTIVE: boolean;
  RECORDS: ItemRecord[];
};

export interface DeleteItemConfirmationModalProps {
  showDeleteConfirm: boolean;
  setShowDeleteConfirm: (show: boolean) => void;
  selectedRecords: Set<string>; // Set of ITEM_IDs to delete
  confirmDelete: () => void; // Function to call when delete is confirmed
}

export interface OverridePhotoConfirmationModalProps {
  showOverrideConfirm: boolean;
  setShowOverrideConfirm: (show: boolean) => void;
  confirmOverride: () => void; // Function to call when delete is confirmed
}

export interface EditItemDialogProps {
  loading: boolean;
  isOpen: boolean;
  allItems: Record<string, GroupedItem>;
  selectedItem: GroupedItem | null;
  setCloseAction: (open: boolean) => void;
  setLoadingAction: (loading: boolean) => void;
  onSave: (
    item: GroupedItem & {
      _formData: {
        photo?: File;
        removeExistingImage: boolean;
      };
      _hasPhotoChanged?: boolean;
      _hasDescriptionChanged?: boolean;
      _hasIsActiveChanged?: boolean;
      _hasRecordsChanged?: boolean;
    }
  ) => void;
  onDelete: (selectedRecords: Set<string>) => void;
  onAdd: (newRecord: ItemRecord) => void;
}

export interface AddNewItemDialogProps {
  loading: boolean;
  isOpen: boolean;
  allItems: Record<string, GroupedItem>;
  setCloseAction: (open: boolean) => void;
  onAdd: (newItem: NewItemData) => void;
}

interface ItemRecordForAdd {
  ITEM_MARKET_ITEM_NAME: string;
  ITEM_MARKET_VALUE: number;
}

export type NewItemData = {
  ITEM_NAME: string;
  ITEM_DESCRIPTION: string;
  ITEM_TYPE: string;
  ITEM_FILENAME: string; // Now a string for the filename
  uploadedPhotoFile?: File; // New field for the actual file content
  ITEM_IS_ACTIVE: boolean;
  isMarketItem: boolean;
  isNewPhoto: boolean;
  selectedExistingFilename?: string;
  RECORDS?: ItemRecordForAdd[];
};

export type ItemPhotoSelectorProps = {
  allItems: Record<string, GroupedItem>;
  filename?: string;
  setFilename: (filename: string) => void;
};

export const addRecordSchema = z.object({
  ITEM_MARKET_ITEM_NAME: z.string().min(1, "Market item name is required"),
  ITEM_MARKET_VALUE: z
    .any()
    .transform((val) => {
      if (typeof val === "number") return val;
      if (typeof val === "string") {
        const num = Number.parseFloat(val);
        return isNaN(num) ? 0 : num;
      }
      return 0;
    })
    .refine((val) => val >= 0, "Market value must be positive"),
});

export const addItemSchema = z
  .object({
    ITEM_NAME: z.string().min(1, "Item name is required"),
    ITEM_DESCRIPTION: z.string().min(1, "Description is required"),
    ITEM_TYPE: z.string().min(1, "Type is required"),
    ITEM_FILENAME: z.string().optional(),
    selectedExistingFilename: z.string().optional(), // source name when using an existing photo
    uploadedPhotoFile: z.any(), // Accept anything, refine below
    ITEM_IS_ACTIVE: z.boolean(),
    isMarketItem: z.boolean(),
    isNewType: z.boolean(),
    isNewPhoto: z.boolean(),
    records: z.array(addRecordSchema).optional(),
  })
  .superRefine((data, ctx) => {
    const isFileLike = (f: any) =>
      !!f &&
      typeof f === "object" &&
      typeof (f as any).name === "string" &&
      typeof (f as any).size === "number" &&
      typeof (f as any).type === "string";

    if (data.isNewPhoto) {
      if (!isFileLike(data.uploadedPhotoFile)) {
        ctx.addIssue({
          code: "custom",
          message: "Photo is required",
          path: ["uploadedPhotoFile"],
        });
      }
    } else {
      if (!data.selectedExistingFilename) {
        ctx.addIssue({
          code: "custom",
          message: "Please select an existing photo.",
          path: ["selectedExistingFilename"],
        });
      }
    }

    if (data.isMarketItem) {
      if (!data.records || data.records.length === 0) {
        ctx.addIssue({
          code: "custom",
          message: "Market items must have at least one record.",
          path: ["records"],
        });
      } else {
        data.records.forEach((record, index) => {
          if (
            !record.ITEM_MARKET_ITEM_NAME ||
            record.ITEM_MARKET_ITEM_NAME.trim() === ""
          ) {
            ctx.addIssue({
              code: "custom",
              message: "Market item name is required for all records.",
              path: [`records.${index}.ITEM_MARKET_ITEM_NAME`],
            });
          }
          if (
            record.ITEM_MARKET_VALUE === undefined ||
            record.ITEM_MARKET_VALUE < 0
          ) {
            ctx.addIssue({
              code: "custom",
              message: "Market value must be positive for all records.",
              path: [`records.${index}.ITEM_MARKET_VALUE`],
            });
          }
        });
      }
    } else {
      if (data.records && data.records.length > 0) {
        ctx.addIssue({
          code: "custom",
          message: "Non-market items cannot have records.",
          path: ["records"],
        });
      }
    }
  });

export type AddItemFormData = z.infer<typeof addItemSchema>;
