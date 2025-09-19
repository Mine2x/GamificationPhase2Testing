import React, { useEffect, useState } from "react";
import {
  AddItemFormData,
  addItemSchema,
  AddNewItemDialogProps,
  NewItemData,
} from "../types";
import {
  Controller,
  SubmitHandler,
  useFieldArray,
  useForm,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import ItemPhotoUpload from "@/components/ItemPhotoUpload";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import ItemPhotoSelector from "./ItemPhotoSelector";
import ConfirmOverridePhotoDialog from "./ConfirmOverridePhotoDialog";

const getExt = (name?: string | null) => {
  if (!name) return "";
  const m = name.match(/\.(jpe?g|png|gif|webp)$/i);
  return m ? m[0].toLowerCase() : "";
};

const sanitizeBase = (s: string) => s.trim().replace(/\s+/g, "_");

export default function AddNewItemDialog({
  loading,
  isOpen,
  allItems,
  setCloseAction,
  onAdd,
}: AddNewItemDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AddItemFormData>({
    resolver: zodResolver(addItemSchema),
    defaultValues: {
      ITEM_NAME: "",
      ITEM_DESCRIPTION: "",
      ITEM_TYPE: "",
      ITEM_FILENAME: "", // Default to empty string
      uploadedPhotoFile: undefined,
      ITEM_IS_ACTIVE: true,
      isMarketItem: false,
      isNewType: false,
      isNewPhoto: true,
      records: [],
    },
  });

  const [showOverrideConfirm, setShowOverrideConfirm] = useState(false);
  const [pendingSubmitData, setPendingSubmitData] =
    useState<NewItemData | null>(null);

  const isMarketItem = watch("isMarketItem");
  const isNewType = watch("isNewType");
  const isNewPhoto = watch("isNewPhoto");
  const itemFilename = watch("ITEM_FILENAME"); // final derived filename
  const selectedExistingFilename = watch("selectedExistingFilename");
  const uploadedPhotoFile = watch("uploadedPhotoFile");
  const itemName = watch("ITEM_NAME");

  useEffect(() => {
    // decide which file name supplies the extension
    const sourceName = isNewPhoto
      ? (uploadedPhotoFile && uploadedPhotoFile.name) || ""
      : selectedExistingFilename || "";

    const ext = getExt(sourceName);
    const base = itemName ? sanitizeBase(itemName) : "";
    const derived = base && ext ? `${base}${ext}` : "";
    // set into the form; triggers validation and keeps it in sync
    setValue("ITEM_FILENAME", derived, {
      shouldValidate: true,
      shouldDirty: true,
    });
  }, [
    isNewPhoto,
    uploadedPhotoFile,
    selectedExistingFilename,
    itemName,
    setValue,
  ]);

  const setItemFilename = (filename: string) => {
    setValue("ITEM_FILENAME", filename);
  };

  const { fields, append, remove } = useFieldArray({
    control,
    name: "records",
  });

  // Reset form when dialog opens
  useEffect(() => {
    if (isOpen) {
      reset({
        ITEM_NAME: "",
        ITEM_DESCRIPTION: "",
        ITEM_TYPE: "",
        ITEM_FILENAME: "",
        uploadedPhotoFile: undefined,
        ITEM_IS_ACTIVE: true,
        isMarketItem: false,
        isNewType: false,
        isNewPhoto: true,
        records: [],
      });
    }
  }, [isOpen, reset]);

  // Handle isMarketItem toggle
  useEffect(() => {
    if (isMarketItem && fields.length === 0) {
      append({ ITEM_MARKET_ITEM_NAME: "", ITEM_MARKET_VALUE: 0 });
    } else if (!isMarketItem && fields.length > 0) {
      remove(); // Remove all records if not a market item
    }
  }, [isMarketItem, fields.length, append, remove]);

  const onSubmit: SubmitHandler<AddItemFormData> = async (data) => {
    const newItem: NewItemData = {
      ITEM_NAME: data.ITEM_NAME,
      ITEM_DESCRIPTION: data.ITEM_DESCRIPTION,
      ITEM_TYPE: data.ITEM_TYPE,
      ITEM_FILENAME: data.ITEM_FILENAME || "",
      uploadedPhotoFile: data.uploadedPhotoFile ?? undefined,
      ITEM_IS_ACTIVE: data.ITEM_IS_ACTIVE,
      isMarketItem: data.isMarketItem,
      isNewPhoto: data.isNewPhoto,
      selectedExistingFilename: data.selectedExistingFilename,
      RECORDS: data.isMarketItem ? data.records : [],
    };

    const filenameExists = Object.values(allItems).some(
      (item) => item.ITEM_FILENAME === data.ITEM_FILENAME
    );

    if (filenameExists) {
      setPendingSubmitData(newItem);
      setShowOverrideConfirm(true);
      return;
    }

    onAdd(newItem);
  };

  const handleCancel = () => {
    reset();
    setCloseAction(false);
  };

  const handleAddRecord = () => {
    append({ ITEM_MARKET_ITEM_NAME: "", ITEM_MARKET_VALUE: 0 });
  };

  const handleRemoveRecord = (index: number) => {
    remove(index);
  };

  const handleClearFilename = () => {
    setValue("uploadedPhotoFile", undefined);
  };

  const handleConfirmOverride = async () => {
    if (pendingSubmitData) {
      onAdd(pendingSubmitData);
      setShowOverrideConfirm(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setCloseAction}>
      <DialogContent
        className={`${
          isNewPhoto ? "max-w-2xl" : "!max-w-5xl"
        } max-h-[85vh] overflow-y-auto`}
      >
        <DialogHeader>
          <DialogTitle>Add New Item</DialogTitle>
          <DialogDescription>Create a new inventory item.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Item Info */}
          <div className="space-y-2">
            <Label htmlFor="itemName">Item Name</Label>
            <Controller
              name="ITEM_NAME"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="itemName"
                  type="text"
                  placeholder="Enter item name"
                  disabled={isSubmitting || loading}
                />
              )}
            />
            {errors.ITEM_NAME && (
              <p className="text-sm text-red-500">{errors.ITEM_NAME.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="itemDescription">Item Description</Label>
            <Controller
              name="ITEM_DESCRIPTION"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="itemDescription"
                  type="text"
                  placeholder="Enter item description"
                  disabled={isSubmitting || loading}
                />
              )}
            />
            {errors.ITEM_DESCRIPTION && (
              <p className="text-sm text-red-500">
                {errors.ITEM_DESCRIPTION.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="itemType">Item Type</Label>
              <div className="flex items-center gap-2">
                <Controller
                  name="isNewType"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      id="isNewType"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isSubmitting || loading}
                      className="hover:cursor-pointer border-[var(--foreground)]"
                    />
                  )}
                />
                <Label htmlFor="isNewType" className="cursor-pointer">
                  Is New Type?
                </Label>
              </div>
            </div>
            <Controller
              name="ITEM_TYPE"
              control={control}
              render={({ field }) =>
                isNewType ? (
                  <Input
                    {...field}
                    id="itemType"
                    type="text"
                    placeholder="Enter new item type"
                    disabled={isSubmitting || loading}
                  />
                ) : (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting || loading}
                  >
                    <SelectTrigger id="itemType">
                      <SelectValue placeholder="Select item type" />
                    </SelectTrigger>
                    <SelectContent>
                      {[
                        ...new Set(
                          Object.values(allItems).map((item) => item.ITEM_TYPE)
                        ),
                      ]
                        .sort()
                        .map((type, idx) => (
                          <SelectItem
                            key={`add-new-type-${type}-${idx}`}
                            value={type}
                          >
                            {type}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                )
              }
            />
            {errors.ITEM_TYPE && (
              <p className="text-sm text-red-500">{errors.ITEM_TYPE.message}</p>
            )}
          </div>

          <div className="flex items-center gap-4">
            <Label htmlFor="isActive" className="cursor-pointer">
              Active Status
            </Label>
            <Controller
              name="ITEM_IS_ACTIVE"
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

          {/* Filename Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="itemFilename">Item File</Label>
              <div className="flex items-center gap-2">
                <Controller
                  name="isNewPhoto"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      id="isNewPhoto"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isSubmitting || loading}
                      className="hover:cursor-pointer border-[var(--foreground)]"
                    />
                  )}
                />
                <Label htmlFor="isNewPhoto" className="cursor-pointer">
                  Is New Photo?
                </Label>
              </div>
            </div>
          </div>

          {/* Photo Upload (IF NEW PHOTO) */}
          {isNewPhoto ? (
            <div className="space-y-2">
              <Controller
                name="uploadedPhotoFile"
                control={control}
                render={({ field }) => (
                  <ItemPhotoUpload
                    value={field.value ?? undefined}
                    onChange={field.onChange}
                    existingImageUrl={isNewPhoto ? null : itemFilename ?? null}
                    onRemoveExisting={handleClearFilename} // Callback to clear filename and file content
                    disabled={isSubmitting || loading}
                  />
                )}
              />
              {errors.uploadedPhotoFile && (
                <p className="text-sm text-red-500">
                  {"message" in errors.uploadedPhotoFile &&
                  typeof errors.uploadedPhotoFile.message === "string"
                    ? errors.uploadedPhotoFile.message
                    : null}
                </p>
              )}
            </div>
          ) : (
            <ItemPhotoSelector
              allItems={allItems}
              filename={selectedExistingFilename}
              setFilename={(fn: string) =>
                setValue("selectedExistingFilename", fn, {
                  shouldValidate: true,
                })
              }
            />
          )}
          <Separator />

          {/* Market Item Checkbox */}
          <div className="flex items-center gap-2">
            <Controller
              name="isMarketItem"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="isMarketItem"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isSubmitting || loading}
                  className="hover:cursor-pointer border-[var(--foreground)]"
                />
              )}
            />
            <Label htmlFor="isMarketItem" className="cursor-pointer">
              Is Market Item?
            </Label>
          </div>
          {errors.isMarketItem && (
            <p className="text-sm text-red-500">
              {errors.isMarketItem.message}
            </p>
          )}

          {/* Market Records Section (Conditional) */}
          {isMarketItem && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-lg font-semibold">Market Records</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddRecord}
                  disabled={isSubmitting || loading}
                >
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Record
                </Button>
              </div>
              {errors.records && errors.records.message && (
                <p className="text-sm text-red-500">{errors.records.message}</p>
              )}
              <div className="space-y-3 max-h-[25vh] overflow-y-auto pr-2">
                {fields.map((record, index) => (
                  <Card key={record.id} className="relative">
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor={`record-${index}-name`}>
                            Item Market Item Name
                          </Label>
                          <Controller
                            name={`records.${index}.ITEM_MARKET_ITEM_NAME`}
                            control={control}
                            render={({ field }) => (
                              <Select
                                value={field.value}
                                onValueChange={field.onChange}
                                disabled={isSubmitting || loading}
                              >
                                <SelectTrigger
                                  id={`record-${index}-name`}
                                  className="w-48 placeholder:truncate"
                                >
                                  <SelectValue placeholder="Select existing item" />
                                </SelectTrigger>
                                <SelectContent>
                                  {Object.values(allItems).map((item) => (
                                    <SelectItem
                                      key={`add-new-item-market-item-name-${item.ITEM_NAME}`}
                                      value={item.ITEM_NAME}
                                    >
                                      {item.ITEM_DESCRIPTION}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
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
                                onChange={(e) =>
                                  field.onChange(
                                    Number.parseFloat(e.target.value) || 0
                                  )
                                }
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
                      {fields.length > 1 && ( // Allow removing if more than one record
                        <div className="w-full flex justify-end">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRemoveRecord(index)}
                            disabled={isSubmitting || loading}
                            className="w-24"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span>Delete</span>
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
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
              {loading || isSubmitting ? "Adding..." : "Add Item"}
            </Button>
          </DialogFooter>
        </form>
        <ConfirmOverridePhotoDialog
          showOverrideConfirm={showOverrideConfirm}
          setShowOverrideConfirm={setShowOverrideConfirm}
          confirmOverride={handleConfirmOverride}
        />
      </DialogContent>
    </Dialog>
  );
}
