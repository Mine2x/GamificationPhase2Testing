import type React from "react";
import { useEffect, useState } from "react";
import {
  useForm,
  Controller,
  useFieldArray,
  SubmitHandler,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import ItemPhotoUpload from "@/components/ItemPhotoUpload";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { EditItemDialogProps, ItemRecord } from "../types";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { PlusCircle, Trash2 } from "lucide-react";
import DeleteItemConfirmationModal from "./DeleteItemConfirmationModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

const recordSchema = z.object({
  ITEM_ID: z.string(),
  ITEM_MARKET_ITEM_NAME: z.string().min(1, "Market item name is required"),
  ITEM_MARKET_VALUE: z
    .any()
    .transform((val) => {
      if (typeof val === "number") return val;
      if (typeof val === "string") {
        const num = parseFloat(val);
        return isNaN(num) ? 0 : num;
      }
      return 0;
    })
    .refine((val) => val >= 0, "Market value must be positive"),
  ITEM_LAST_MODIFIED_DATE: z.string(),
  ITEM_LAST_MODIFIED_BY: z.string(),
});

const editItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  isActive: z.boolean(),
  photo: z.instanceof(File).optional(),
  records: z.array(recordSchema),
});

export type EditItemFormData = z.infer<typeof editItemSchema>;

function EditItemDialog({
  loading,
  isOpen,
  selectedItem,
  allItems,
  setCloseAction,
  setLoadingAction,
  onSave,
  onDelete,
  onAdd,
}: EditItemDialogProps) {
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [selectedRecordsId, setSelectedRecordsId] = useState<Set<string>>(
    new Set()
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [newRecordName, setNewRecordName] = useState<string>("");
  const [newRecordValue, setNewRecordValue] = useState<number>(0);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditItemFormData>({
    resolver: zodResolver(editItemSchema),
    defaultValues: {
      description: "",
      isActive: false,
      photo: undefined,
      records: [],
    },
  });

  const { fields, update, append } = useFieldArray({
    control,
    name: "records",
  });

  const isNonMarketItem =
    selectedItem &&
    selectedItem.RECORDS.length === 1 &&
    selectedItem.RECORDS[0].ITEM_MARKET_ITEM_NAME.trim() === "";

  // Reset form when dialog opens or selectedItem changes
  useEffect(() => {
    if (isOpen && selectedItem) {
      reset({
        description: selectedItem.ITEM_DESCRIPTION || "",
        isActive: selectedItem.ITEM_IS_ACTIVE || false,
        photo: undefined,
        records: selectedItem.RECORDS || [],
      });
      setNewRecordName("");
      setNewRecordValue(0);
      setRemoveExistingImage(false);
      setSelectedRecordsId(new Set());
    }
  }, [isOpen, selectedItem, reset]);

  const onSubmit: SubmitHandler<EditItemFormData> = async (
    data: EditItemFormData
  ) => {
    if (!selectedItem) return;

    // Update all records at once during submission
    data.records.forEach((record, index) => {
      update(index, record);
    });

    // Check if there are any changes
    const hasDescriptionChanged =
      data.description !== selectedItem.ITEM_DESCRIPTION;
    const hasIsActiveChanged = data.isActive !== selectedItem.ITEM_IS_ACTIVE;
    const hasPhotoChanged = !!data.photo || removeExistingImage;
    const hasRecordsChanged = data.records.some((record, index) => {
      const originalRecord = selectedItem.RECORDS[index];
      if (!originalRecord) return true;
      return record.ITEM_MARKET_VALUE !== originalRecord.ITEM_MARKET_VALUE;
    });

    if (
      !hasDescriptionChanged &&
      !hasPhotoChanged &&
      !hasIsActiveChanged &&
      !hasRecordsChanged
    ) {
      toast.info("No changes detected");
      setCloseAction(false);
      return;
    }

    // Pass form data and flags to parent component
    onSave({
      ITEM_NAME: selectedItem.ITEM_NAME,
      ITEM_DESCRIPTION: data.description,
      ITEM_TYPE: selectedItem.ITEM_TYPE,
      ITEM_IS_ACTIVE: data.isActive,
      ITEM_FILENAME: selectedItem.ITEM_FILENAME,
      RECORDS: data.records,
      _formData: {
        photo: data.photo,
        removeExistingImage: removeExistingImage,
      },
      _hasPhotoChanged: hasPhotoChanged,
      _hasDescriptionChanged: hasDescriptionChanged,
      _hasIsActiveChanged: hasIsActiveChanged,
      _hasRecordsChanged: hasRecordsChanged,
    });
  };

  const handleCancel = () => {
    reset();
    setRemoveExistingImage(false);
    setSelectedRecordsId(new Set());
    setCloseAction(false);
  };

  const toggleRecordSelection = (recordId: string) => {
    setSelectedRecordsId((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(recordId)) {
        newSet.delete(recordId);
      } else {
        newSet.add(recordId);
      }
      return newSet;
    });
  };

  const toggleSelectAll = () => {
    if (selectedRecordsId.size === fields.length) {
      setSelectedRecordsId(new Set());
    } else {
      setSelectedRecordsId(new Set(fields.map((record) => record.ITEM_ID)));
    }
  };

  const handleDeleteSelected = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    onDelete(selectedRecordsId);
  };

  const handleAddNewRecord = async () => {
    if (!selectedItem) {
      toast.error("No item selected to add a record to.");
      return;
    }

    if (newRecordName.trim() === "" || newRecordValue <= 0) {
      toast.error(
        "Please fill in both market item name and a positive value for the new record."
      );
      return;
    }

    const SqlData = [
      {
        Item_Name: selectedItem.ITEM_NAME,
        Item_Description: selectedItem.ITEM_DESCRIPTION,
        Item_Type: selectedItem.ITEM_TYPE,
        Item_FileName: selectedItem.ITEM_FILENAME,
        Item_Is_Active: selectedItem.ITEM_IS_ACTIVE ? 1 : 0,
        Item_Market_Item_Name: newRecordName,
        Item_Market_Value: newRecordValue,
      },
    ];

    setLoadingAction(true);
    const resp = await fetch("/api/snowflake/additem?type=addItem", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ SqlData }),
    });

    const body = await resp.json();

    if (!resp.ok) {
      console.error("Error adding new record:", body.error);
      toast.error("Failed to add new record: " + body.error);
      return;
    }

    const newRecordRaw = Array.isArray(body.data) ? body.data[0] : body.data;
    const newRecord: ItemRecord = {
      ITEM_ID: newRecordRaw.ITEM_ID,
      ITEM_MARKET_ITEM_NAME: newRecordRaw.ITEM_MARKET_ITEM_NAME,
      ITEM_MARKET_VALUE: Number(newRecordRaw.ITEM_MARKET_VALUE),
      ITEM_LAST_MODIFIED_DATE: newRecordRaw.ITEM_LAST_MODIFIED_DATE,
      ITEM_LAST_MODIFIED_BY: newRecordRaw.ITEM_LAST_MODIFIED_BY,
    };
    append(newRecord);
    setNewRecordName("");
    setNewRecordValue(0);
    onAdd(newRecord);
  };

  if (!selectedItem) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setCloseAction}>
      <DialogContent className="max-w-md overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Edit Item</DialogTitle>
          <DialogDescription>
            Update {selectedItem.ITEM_DESCRIPTION}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="description">Item Description</Label>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="description"
                  type="text"
                  placeholder="Enter item description..."
                  disabled={isSubmitting || loading}
                />
              )}
            />
            {errors.description && (
              <p className="text-sm text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Active Status Switch */}
          <div className="flex items-center gap-4">
            <Label htmlFor="isActive" className="cursor-pointer">
              Active Status
            </Label>
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <Switch
                  id="isActive"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isSubmitting || loading}
                />
              )}
            />
          </div>

          {/* Photo Upload */}
          <div className="space-y-2">
            <Label>Photo</Label>
            <Controller
              name="photo"
              control={control}
              render={({ field }) => (
                <ItemPhotoUpload
                  value={field.value}
                  onChange={field.onChange}
                  existingImageUrl={
                    removeExistingImage ? null : selectedItem.ITEM_FILENAME
                  }
                  onRemoveExisting={() => setRemoveExistingImage(true)}
                />
              )}
            />
            {errors.photo && (
              <p className="text-sm text-red-500">{errors.photo.message}</p>
            )}
          </div>

          {/* Records Section */}
          {!isNonMarketItem && (
            <>
              <Separator />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label className="text-lg font-semibold">
                      Market Records
                    </Label>
                    <span className="text-sm text-muted-foreground">
                      ({fields.length} record{fields.length > 1 ? "s" : ""})
                    </span>
                  </div>
                  {fields.length > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="select-all"
                          checked={
                            selectedRecordsId.size === fields.length &&
                            fields.length > 0
                          }
                          onCheckedChange={toggleSelectAll}
                          disabled={isSubmitting || loading}
                        />
                        <Label
                          htmlFor="select-all"
                          className="text-sm cursor-pointer"
                        >
                          Select All
                        </Label>
                      </div>

                      {selectedRecordsId.size > 0 && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={handleDeleteSelected}
                          disabled={isSubmitting || loading}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete ({selectedRecordsId.size})
                        </Button>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-3 overflow-y-auto max-h-[40vh]">
                  {fields.map((record, index) => (
                    <Card
                      key={record.id}
                      className={`transition-colors relative ${
                        selectedRecordsId.has(record.ITEM_ID)
                          ? "ring-2 ring-destructive bg-destructive/5"
                          : ""
                      }`}
                    >
                      <CardContent className="space-y-4">
                        <Checkbox
                          checked={selectedRecordsId.has(record.ITEM_ID)}
                          onCheckedChange={() =>
                            toggleRecordSelection(record.ITEM_ID)
                          }
                          disabled={isSubmitting || loading}
                          className="absolute top-4 right-4 border-1 border-[var(--primary)] hover:cursor-pointer"
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Market Item Name */}
                          <div className="space-y-2">
                            <Label htmlFor={`record-${index}-name`}>
                              Item Market Item Name
                            </Label>
                            <Controller
                              name={`records.${index}.ITEM_MARKET_ITEM_NAME`}
                              control={control}
                              render={({ field }) => (
                                <Input
                                  {...field}
                                  id={`record-${index}-name`}
                                  placeholder="Enter market item name..."
                                  disabled={isSubmitting || loading || true}
                                />
                              )}
                            />
                            {errors.records?.[index]?.ITEM_MARKET_ITEM_NAME && (
                              <p className="text-sm text-red-500">
                                {
                                  errors.records[index]?.ITEM_MARKET_ITEM_NAME
                                    ?.message
                                }
                              </p>
                            )}
                          </div>

                          {/* Market Value */}
                          <div className="space-y-2">
                            <Label htmlFor={`record-${index}-value`}>
                              Market Value
                            </Label>
                            <Controller
                              name={`records.${index}.ITEM_MARKET_VALUE`}
                              control={control}
                              render={({ field }) => (
                                <Input
                                  {...field}
                                  id={`record-${index}-value`}
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  placeholder="0.00"
                                  disabled={isSubmitting || loading}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    field.onChange(
                                      val === "" ? 0 : parseFloat(val)
                                    );
                                  }}
                                />
                              )}
                            />
                            {errors.records?.[index]?.ITEM_MARKET_VALUE && (
                              <p className="text-sm text-red-500">
                                {
                                  errors.records[index]?.ITEM_MARKET_VALUE
                                    ?.message
                                }
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Record metadata */}
                        <div className="text-xs text-muted-foreground">
                          Last modified:{" "}
                          {new Date(
                            record.ITEM_LAST_MODIFIED_DATE
                          ).toLocaleString()}{" "}
                          by {record.ITEM_LAST_MODIFIED_BY}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </>
          )}

          {isNonMarketItem ? (
            <>
              <Separator />
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Label className="text-lg font-semibold">
                    Market Records
                  </Label>
                  <span className="text-sm text-muted-foreground">
                    This item is not a market item
                  </span>
                </div>
              </div>
            </>
          ) : null}

          {/* Add New Record Section (only for market items) */}
          {!isNonMarketItem && (
            <>
              <Separator />
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Label className="text-lg font-semibold">
                    Add New Market Record
                  </Label>
                </div>
                <Card>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="new-record-name">
                          Item Market Item Name
                        </Label>
                        <Select
                          value={newRecordName}
                          onValueChange={setNewRecordName}
                          disabled={isSubmitting || loading}
                        >
                          <SelectTrigger id="new-record-name" className="w-48">
                            <SelectValue placeholder="Select existing item" />
                          </SelectTrigger>
                          <SelectContent>
                            {/* Dropdown only shows values that are not in selectedItem's RECORDS */}
                            {Object.values(
                              Object.values(allItems).filter((item) => {
                                return !selectedItem?.RECORDS.find(
                                  (record) =>
                                    record.ITEM_MARKET_ITEM_NAME ===
                                      item.ITEM_NAME ||
                                    item.ITEM_NAME === selectedItem.ITEM_NAME
                                );
                              })
                            ).map((item) => (
                              <SelectItem
                                key={`edit-modal-${item.ITEM_NAME}`}
                                value={item.ITEM_NAME}
                              >
                                {item.ITEM_DESCRIPTION}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-record-value">Market Value</Label>
                        <Input
                          id="new-record-value"
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={newRecordValue}
                          onChange={(e) =>
                            setNewRecordValue(
                              Number.parseFloat(e.target.value) || 0
                            )
                          }
                          disabled={isSubmitting || loading}
                        />
                      </div>
                    </div>
                    <Button
                      type="button"
                      onClick={handleAddNewRecord}
                      disabled={
                        isSubmitting ||
                        loading ||
                        newRecordName.trim() === "" ||
                        newRecordValue <= 0
                      }
                      className="w-full"
                    >
                      <PlusCircle className="h-4 w-4 mr-2" />
                      Add Record
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting || loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || loading}>
              {loading || isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
      <DeleteItemConfirmationModal
        selectedRecords={selectedRecordsId}
        confirmDelete={confirmDelete}
        showDeleteConfirm={showDeleteConfirm}
        setShowDeleteConfirm={setShowDeleteConfirm}
      />
    </Dialog>
  );
}

export default EditItemDialog;
