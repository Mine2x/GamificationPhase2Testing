"use client";

import ServerImage from "@/components/ServerImage";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Edit, PackagePlus, Plus, RefreshCcw, Search } from "lucide-react";
import React, { useState } from "react";
import { useItems } from "../ItemsProvider";
import { Badge } from "@/components/ui/badge";
import EditItemModal from "./EditItemModal";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { GroupedItem, ItemRecord, NewItemData } from "../types";
import ImageDialog from "./ImageDialog";
import { groupItems } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import AddNewItemDialog from "./AddNewItemDialog";
import { Item } from "@/types/item";

function EditItemTable() {
  const { items: itemsData } = useItems();
  const [items, setItems] = useState<Record<string, GroupedItem>>(
    itemsData || []
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItemForEdit, setSelectedItemForEdit] =
    useState<GroupedItem | null>(null);
  const [updatedItems, setUpdatedItems] = useState<Record<string, number>>({});
  const [isEditItemModalOpen, setIsEditItemModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{
    filename: string;
    description: string;
    refreshTrigger?: number;
  } | null>(null);
  const [addItemDialogOpen, setAddItemDialogOpen] = useState(false);

  const filteredItems = Object.values(items).filter(
    (item) =>
      String(item.ITEM_NAME).toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(item.ITEM_TYPE).toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(item.ITEM_DESCRIPTION)
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  const handleEditItem = (item: GroupedItem) => {
    setSelectedItemForEdit(item);
    setIsEditItemModalOpen(true);
  };

  const onEditItemAction = async (
    updatedItem: GroupedItem & {
      _formData?: {
        photo?: File;
        removeExistingImage: boolean;
      };
      _hasPhotoChanged?: boolean;
      _hasDescriptionChanged?: boolean;
      _hasIsActiveChanged?: boolean;
      _hasRecordsChanged?: boolean;
    }
  ) => {
    if (!selectedItemForEdit) return;

    setActionLoading(true);

    try {
      let updatedFilename = selectedItemForEdit.ITEM_FILENAME;
      let SqlData = [];

      // IF THERE IS DESCRIPTION OR ACTIVE STATUS CHANGE, PREPARE PAYLOAD FOR EACH RECORD
      if (
        updatedItem._hasDescriptionChanged ||
        updatedItem._hasIsActiveChanged
      ) {
        for (const record of updatedItem.RECORDS) {
          SqlData.push({
            Item_Name: selectedItemForEdit.ITEM_NAME,
            Item_Market_Item_Name: record.ITEM_MARKET_ITEM_NAME,
            Item_Market_Value: record.ITEM_MARKET_VALUE,
            Item_Description: updatedItem.ITEM_DESCRIPTION,
            Item_Is_Active: updatedItem.ITEM_IS_ACTIVE ? 1 : 0,
            Last_Modified_Date: record.ITEM_LAST_MODIFIED_DATE,
          });
        }
      }

      if (updatedItem._hasRecordsChanged) {
        for (const record of updatedItem.RECORDS) {
          const inSqlData = SqlData.find(
            (e) =>
              e.Item_Market_Item_Name === record.ITEM_MARKET_ITEM_NAME &&
              e.Item_Market_Value === record.ITEM_MARKET_VALUE
          );
          if (inSqlData) continue; // Skip if already in SqlData
          SqlData.push({
            Item_Name: selectedItemForEdit.ITEM_NAME,
            Item_Market_Item_Name: record.ITEM_MARKET_ITEM_NAME,
            Item_Market_Value: record.ITEM_MARKET_VALUE,
            Last_Modified_Date: record.ITEM_LAST_MODIFIED_DATE,
          });
        }
      }

      if (SqlData.length > 0) {
        const resp = await fetch(`/api/snowflake/additem?type=editItem`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ SqlData }),
        });

        if (!resp.ok) {
          const errorData = await resp.json();
          throw new Error(errorData.error || "Failed to update item");
        }

        const body = await resp.json();
        const newItem = body.data[selectedItemForEdit.ITEM_NAME];

        // UI change: Update local state for items that have been changed with newItem data
        // Update local state while preserving existing data
        setItems((prev) => ({
          ...prev,
          [selectedItemForEdit.ITEM_NAME]: {
            ...prev[selectedItemForEdit.ITEM_NAME], // Keep existing item data
            ...newItem, // Merge with new data
            RECORDS:
              newItem.RECORDS || prev[selectedItemForEdit.ITEM_NAME].RECORDS,
          },
        }));
      }

      // 2. Handle image changes
      if (updatedItem._hasPhotoChanged && updatedItem._formData) {
        const { photo, removeExistingImage } = updatedItem._formData;

        if (removeExistingImage && !photo) {
          updatedFilename = "";
        }

        if (photo) {
          const formData = new FormData();
          formData.append("file", photo);
          formData.append("dir", "items");

          if (selectedItemForEdit.ITEM_FILENAME) {
            formData.append("filename", selectedItemForEdit.ITEM_FILENAME);
          }

          const uploadResponse = await fetch("/api/assets/upload", {
            method: "POST",
            body: formData,
          });

          if (!uploadResponse.ok) {
            const errorData = await uploadResponse.json();
            throw new Error(errorData.error || "Failed to upload image");
          }

          const uploadResult = await uploadResponse.json();
          updatedFilename = uploadResult.fileName;
        }
      }

      // 3. Add timestamp to force refresh when photo changes
      if (updatedItem._hasPhotoChanged) {
        setUpdatedItems((prev) => ({
          ...prev,
          [selectedItemForEdit.ITEM_NAME]: Date.now(), // Add timestamp for cache busting
        }));
      }

      toast.success(
        `Item "${selectedItemForEdit.ITEM_DESCRIPTION}" updated successfully`
      );
    } catch (error) {
      console.error("Error updating item:", error);
      toast.error(
        `Error: ${
          error instanceof Error ? error.message : "Unknown error occurred"
        }`
      );
    } finally {
      setActionLoading(false);
      setIsEditItemModalOpen(false);
    }
  };

  const onDeleteItemAction = async (selectedRecordsId: Set<string>) => {
    if (selectedRecordsId.size === 0) {
      toast.error("No records selected for deletion");
      return;
    }

    if (!selectedItemForEdit) {
      toast.error("No item selected for deletion");
      return;
    }

    setActionLoading(true);

    try {
      const SqlData = Array.from(selectedRecordsId).map((itemId) => ({
        Item_Name: selectedItemForEdit?.ITEM_NAME || "",
        Item_Market_Item_Name:
          selectedItemForEdit?.RECORDS.find((i) => i.ITEM_ID === itemId)
            ?.ITEM_MARKET_ITEM_NAME || "",
      }));

      const resp = await fetch(`/api/snowflake/additem?type=deleteItem`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ SqlData }),
      });

      if (!resp.ok) {
        const errorData = await resp.json();
        throw new Error(errorData.error || "Failed to delete records");
      }

      // UI update: if selectedRecordsId length === selectedItemForEdit.RECORDS.length, delete the whole item
      setItems((prev) => {
        const key = selectedItemForEdit.ITEM_NAME;
        const oldItem = prev[key];
        const filteredRecords = oldItem.RECORDS.filter(
          (r) => !selectedRecordsId.has(r.ITEM_ID)
        );

        // If no records left, remove the whole item
        if (filteredRecords.length === 0) {
          const { [key]: _, ...rest } = prev;
          // Close the modal and clear selection here
          setIsEditItemModalOpen(false);
          setSelectedItemForEdit(null);
          return rest;
        }

        // Otherwise build a new item object
        const newItem = { ...oldItem, RECORDS: filteredRecords };

        // Update selectedItemForEdit and items
        setSelectedItemForEdit(newItem);
        return { ...prev, [key]: newItem };
      });

      toast.success(`${selectedRecordsId.size} record(s) deleted successfully`);
    } catch (error) {
      console.error("Error deleting records:", error);
      toast.error(
        `Error: ${
          error instanceof Error ? error.message : "Unknown error occurred"
        }`
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleImageClick = (item: GroupedItem) => {
    setSelectedImage({
      filename: item.ITEM_FILENAME,
      description: item.ITEM_DESCRIPTION,
      refreshTrigger: updatedItems[item.ITEM_NAME],
    });
  };

  const refreshItems = async () => {
    const resp = await fetch(`/api/snowflake/additem?type=getitems`);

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

    setItems(sortedGrouped);
  };

  const onAddRecordAction = async (newRecord: ItemRecord) => {
    if (!selectedItemForEdit) {
      toast.error("No item selected for adding records");
      return;
    }

    setSelectedItemForEdit((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        RECORDS: [...(prev.RECORDS || []), newRecord],
      };
    });

    setItems((prev) => {
      const item = prev[selectedItemForEdit.ITEM_NAME];
      if (!item) return prev;
      return {
        ...prev,
        [selectedItemForEdit.ITEM_NAME]: {
          ...item,
          RECORDS: [...item.RECORDS, newRecord],
        },
      };
    });

    setActionLoading(false);
  };

  const onAddItemAction = async (newItem: NewItemData) => {
    // Flow:
    // - Upload/copy photo into staging
    // - SNOWFLAKE DB INSERTION
    // - Delete photo if Snowflake DB action fails
    setActionLoading(true);
    let stagedName: string | null = null;
    let committed = false;

    try {
      // ==== STAGE PHOTO ====
      if (newItem.isNewPhoto && newItem.uploadedPhotoFile) {
        stagedName = `${newItem.ITEM_FILENAME}.staged`;

        const formData = new FormData();
        formData.append("file", newItem.uploadedPhotoFile);
        formData.append("dir", "items");
        formData.append("filename", stagedName);

        const up = await fetch("/api/assets/upload", {
          method: "POST",
          body: formData,
        });
        if (!up.ok) throw new Error("Image upload failed");
      } else if (!newItem.isNewPhoto && newItem.selectedExistingFilename) {
        stagedName = `${newItem.ITEM_FILENAME}.staged`;

        const cp = await fetch("/api/assets/copy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            dir: "items",
            src: newItem.selectedExistingFilename,
            dst: stagedName,
          }),
        });
        if (!cp.ok) throw new Error("Image copy failed");
      }

      // ==== SNOWFLAKE DB INSERTION ===
      const SqlData =
        Array.isArray(newItem.RECORDS) && newItem.RECORDS.length > 0
          ? newItem.RECORDS.map((record) => ({
              Item_Name: newItem.ITEM_NAME,
              Item_Description: newItem.ITEM_DESCRIPTION,
              Item_Type: newItem.ITEM_TYPE,
              Item_FileName: newItem.ITEM_FILENAME,
              Item_Market_Item_Name: record.ITEM_MARKET_ITEM_NAME,
              Item_Market_Value: record.ITEM_MARKET_VALUE,
              Item_Is_Active: newItem.ITEM_IS_ACTIVE ? 1 : 0,
            }))
          : [
              {
                Item_Name: newItem.ITEM_NAME,
                Item_Description: newItem.ITEM_DESCRIPTION,
                Item_Type: newItem.ITEM_TYPE,
                Item_FileName: newItem.ITEM_FILENAME,
                Item_Market_Item_Name: "", // not a market item
                Item_Market_Value: null,
                Item_Is_Active: newItem.ITEM_IS_ACTIVE ? 1 : 0,
              },
            ];

      const resp = await fetch(`/api/snowflake/additem?type=addItem`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ SqlData }),
      });

      const body = await resp.json();

      if (!resp.ok) {
        console.error("Failed to add item:", body.error);
        throw new Error("Failed to add item: " + body.error);
      }

      // ==== COMMIT PHOTO ====
      if (stagedName) {
        await fetch("/api/assets/rename", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            dir: "items",
            src: stagedName,
            dst: newItem.ITEM_FILENAME, // overwrites if already exists
          }),
        });
      }
      committed = true;

      // ==== UI CHANGE ====
      const newItemsFromDbRaw: any[] = body.data;
      const newItemsFromDb: Item[] = newItemsFromDbRaw.map((item) => ({
        ...item,
        ITEM_LAST_MODIFIED_DATE: item.LAST_MODIFIED_DATE,
        ITEM_LAST_MODIFIED_BY: item.LAST_MODIFIED_BY,
      }));
      const groupedNewItems = groupItems(newItemsFromDb) as Record<
        string,
        GroupedItem
      >;

      setItems((prev) => ({
        ...prev,
        ...groupedNewItems,
      }));

      setAddItemDialogOpen(false);
      setSelectedItemForEdit(null);
      toast.success(`Item "${newItem.ITEM_DESCRIPTION}" added successfully`);
    } catch (error) {
      console.error("Error adding item:", error);

      if (!committed && stagedName) {
        try {
          const resp = await fetch("/api/assets/delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ dir: "items", filename: stagedName }),
          });

          if (!resp.ok) {
            const err = await resp.json().catch(() => ({}));
            console.error(
              "Failed to rollback file:",
              err.error || "Unknown error"
            );
          }

          const body = await resp.json();
        } catch (e) {
          console.warn("Failed to rollback file:", e);
        }
      }

      toast.error(
        `Error: ${
          error instanceof Error ? error.message : "Unknown error occurred"
        }`
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div>
      <Card className="max-w-6xl mx-auto h-[80vh]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <PackagePlus className="w-5 h-5" />
                Manage Items
              </CardTitle>
              <CardDescription>
                Add items, manage item details and delete items
              </CardDescription>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <div className="flex gap-4 items-center">
                <RefreshCcw
                  className="h-4 w-4 text-muted-foreground hover:cursor-pointer"
                  onClick={refreshItems}
                />
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  variant="add-constants"
                  onClick={() => setAddItemDialogOpen(true)}
                >
                  <Plus className="h-5 w-5" />
                  Add new
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="h-[80vh] overflow-y-scroll">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>File</TableHead>
                <TableHead>Active</TableHead>
                <TableHead>Edit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow key={`table-item-${item.ITEM_NAME}`}>
                  <TableCell>
                    <div className="font-medium">{item.ITEM_DESCRIPTION}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{item.ITEM_TYPE}</Badge>
                  </TableCell>
                  <TableCell className="flex gap-2 items-center">
                    {item.ITEM_FILENAME ? (
                      <ServerImage
                        filename={item.ITEM_FILENAME}
                        dir="items"
                        alt={item.ITEM_DESCRIPTION || "Item image"}
                        className="h-24 max-w-48 object-cover rounded-md hover:cursor-pointer hover:scale-105 transition ease-in-out"
                        refreshTrigger={updatedItems[item.ITEM_NAME]}
                        onClick={() => handleImageClick(item)}
                      />
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        No file
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    {item.ITEM_IS_ACTIVE ? (
                      <Badge
                        variant="default"
                        className="bg-[var(--positive-metric)]"
                      >
                        Active
                      </Badge>
                    ) : (
                      <Badge
                        variant="default"
                        className="bg-[var(--negative-metric)]"
                      >
                        Inactive
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Edit
                      className="w-4 h-4 hover:cursor-pointer"
                      onClick={() => handleEditItem(item)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <EditItemModal
        isOpen={isEditItemModalOpen}
        loading={actionLoading}
        selectedItem={selectedItemForEdit}
        allItems={items}
        setCloseAction={setIsEditItemModalOpen}
        setLoadingAction={setActionLoading}
        onDelete={onDeleteItemAction}
        onSave={onEditItemAction}
        onAdd={onAddRecordAction}
      />

      <AddNewItemDialog
        loading={actionLoading}
        allItems={items}
        isOpen={addItemDialogOpen}
        setCloseAction={setAddItemDialogOpen}
        onAdd={onAddItemAction}
      />

      {selectedImage && (
        <ImageDialog
          isOpen={!!selectedImage}
          onClose={() => setSelectedImage(null)}
          filename={selectedImage.filename}
          dir="items"
          alt={selectedImage.description || "Item image"}
          refreshTrigger={selectedImage.refreshTrigger}
        />
      )}
    </div>
  );
}

export default EditItemTable;
