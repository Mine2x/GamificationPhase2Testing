"use client";

import { useEffect, useState } from "react";
import { formatDateForSnowflake } from "@/components/dateformater";
import DropdownSelector from "@/components/Dropdown";
import { URL } from "@/lib/constants";
import { toast } from "sonner";
import ItemPhotoUpload from "@/components/ItemPhotoUpload";

type Item = {
  ITEM_NAME: string;
  ITEM_DESCRIPTION: string;
  ITEM_TYPE: string;
  ITEM_FILENAME: string;
  ITEM_MARKET_ITEM_NAME: string;
  ITEM_MARKET_VALUE: string;
  ITEM_IS_ACTIVE: boolean;
  LAST_MODIFIED_DATE: string;
  LAST_MODIFIED_BY: string;
};

type GroupedItems = {
  [itemName: string]: {
    description: string;
    records: Item[];
  };
};

export default function AddItemsForm({ email }: { email: string }) {
  //required data
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [itemOptions, setItemOptions] = useState<string[]>([]);
  const [itemTypeOptions, setItemTypeOptions] = useState<string[]>([]);
  const [itemDesc, setItemDesc] = useState<string[]>([]);

  //edit modal and summary
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [tempItem, setTempItem] = useState<Item | null>(null);

  //submit new items
  const [itemCount, setItemCount] = useState<number>(0); //for add item UI
  const [newItems, setNewItems] = useState<Item[]>([]);
  const [nameMap, setNameMap] = useState<
    Record<
      string,
      { description: string; type: string; filename: string; active: boolean }[]
    >
  >({});
  const [isDuplicate, setIsDuplicate] = useState(false);

  //delete items
  const [deleteItems, setDeleteItems] = useState<Item[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);

  //for image upload
  const [uploadedPhotos, setUploadedPhotos] = useState<(File | undefined)[]>(
    []
  );
  const [uploadingIndexes, setUploadingIndexes] = useState<number[]>([]);
  useEffect(() => {
    setUploadedPhotos(new Array(newItems.length).fill(undefined));
  }, [newItems.length]);

  //required data
  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/snowflake/additem?type=getitems");
      if (!res.ok) {
        throw new Error("Failed to fetch items.");
      }
      const { data } = await res.json();
      setItems(data);
      setItemOptions([
        ...new Set(data.map((row: Item) => row.ITEM_NAME)),
      ] as string[]);
      setItemTypeOptions([
        ...new Set(data.map((row: Item) => row.ITEM_TYPE)),
      ] as string[]);
      setItemDesc([
        ...new Set(data.map((row: Item) => row.ITEM_DESCRIPTION)),
      ] as string[]);
      setNameMap(
        data.reduce(
          (
            acc: Record<
              string,
              {
                description: string;
                type: string;
                filename: string;
                active: boolean;
              }[]
            >,
            row: Item
          ) => {
            if (!acc[row.ITEM_NAME]) {
              acc[row.ITEM_NAME] = [];
            }
            acc[row.ITEM_NAME].push({
              description: row.ITEM_DESCRIPTION,
              type: row.ITEM_TYPE,
              filename: row.ITEM_FILENAME,
              active: row.ITEM_IS_ACTIVE,
            });
            return acc;
          },
          {}
        )
      );
    } catch (err) {
      setError("Failed to fetch items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  //for grouping by name
  const groupedItems = items.reduce((acc: GroupedItems, item: Item) => {
    const name = item.ITEM_NAME;
    if (!acc[name]) {
      acc[name] = {
        description: item.ITEM_DESCRIPTION,
        records: [],
      };
    }
    acc[name].records.push(item);
    return acc;
  }, {});

  const matchingItems = selectedItem
    ? items.filter((item) => item.ITEM_NAME === selectedItem.ITEM_NAME)
    : [];

  //edit modal and summary
  const handleEdit = async (p: Item) => {
    setSelectedItem(p);
    setTempItem(p);
    setIsModalOpen(true);
  };

  const handleUpdate = async () => {
    if (!selectedItem || !tempItem) return;
    const localDate = new Date(
      new Date(selectedItem.LAST_MODIFIED_DATE).getTime() -
        new Date(selectedItem.LAST_MODIFIED_DATE).getTimezoneOffset() * 60000
    ).toISOString();
    const date = await formatDateForSnowflake(localDate);

    try {
      const res = await fetch("/api/snowflake/additem?type=edititem", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          SqlData: [
            {
              Item_Name: tempItem.ITEM_NAME,
              Item_Description: selectedItem.ITEM_DESCRIPTION,
              Item_Type: selectedItem.ITEM_TYPE,
              Item_FileName: selectedItem.ITEM_FILENAME,
              Item_Market_Item_Name: tempItem.ITEM_MARKET_ITEM_NAME,
              Item_Market_Value: selectedItem.ITEM_MARKET_VALUE,
              Item_Is_Active: selectedItem.ITEM_IS_ACTIVE ? "true" : "false",
              Last_Modified_Date: date,
              Last_Modified_By: email,
              Changed_Item_Name: selectedItem.ITEM_NAME,
              Changed_Item_Market_Item_Name: selectedItem.ITEM_MARKET_ITEM_NAME,
            },
          ],
        }),
      });

      const response = await res.json();
      const result = JSON.parse(response.data);

      if (result.Success) {
        setIsModalOpen(false);
        toast.success("Item(s) successfully updated!");
      } else {
        toast.error(
          "Failed to update item(s): " +
            (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      console.error("Error updating item:", error);
    }
  };

  const handleNameUpdate = async () => {
    if (!selectedItem || !tempItem) return;

    const matchingItems = items.filter(
      (item) => item.ITEM_NAME === tempItem.ITEM_NAME
    );

    const SqlData = await Promise.all(
      matchingItems.map(async (item) => ({
        Item_Name: item.ITEM_NAME, //keep original
        Item_Description: selectedItem.ITEM_DESCRIPTION,
        Item_Type: selectedItem.ITEM_TYPE,
        Item_FileName: selectedItem.ITEM_FILENAME,
        Item_Market_Item_Name: item.ITEM_MARKET_ITEM_NAME, //keep original
        Item_Market_Value: selectedItem.ITEM_MARKET_VALUE,
        Item_Is_Active: selectedItem.ITEM_IS_ACTIVE ? "true" : "false",
        Last_Modified_Date: await formatDateForSnowflake(
          new Date(
            new Date(item.LAST_MODIFIED_DATE).getTime() -
              new Date(item.LAST_MODIFIED_DATE).getTimezoneOffset() * 60000
          ).toISOString()
        ),
        Last_Modified_By: email,
        Changed_Item_Name: item.ITEM_NAME, //dont allow name change
        Changed_Item_Market_Item_Name: item.ITEM_MARKET_ITEM_NAME,
      }))
    );

    try {
      const res = await fetch("/api/snowflake/additem?type=edititem", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ SqlData }),
      });

      const response = await res.json();
      const result = JSON.parse(response.data);

      if (result.Success) {
        setIsModalOpen(false);
        toast.success("Item(s) successfully updated!");
      } else {
        toast.error(
          "Failed to update item(s): " +
            (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      console.error("Error updating item:", error);
    }
  };

  //add item
  const handleCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const count = parseInt(e.target.value, 10);
    setItemCount(count);
    setNewItems(
      Array(count).fill({
        ITEM_NAME: "",
        ITEM_DESCRIPTION: "",
        ITEM_TYPE: "",
        ITEM_FILENAME: "",
        ITEM_MARKET_ITEM_NAME: "",
        ITEM_MARKET_VALUE: 0,
        ITEM_IS_ACTIVE: false,
        LAST_MODIFIED_DATE: "",
        LAST_MODIFIED_BY: "",
      })
    );
  };

  const handleItemChange = (
    index: number,
    field: keyof Item,
    value: string | number | boolean
  ) => {
    const updatedItems = [...newItems];
    updatedItems[index][field] = value as never;
    setNewItems(updatedItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const uploading = [...uploadedPhotos];
    for (let index = 0; index < uploading.length; index++) {
      const file = uploading[index];
      if (!file) continue;

      setUploadingIndexes((prev) => [...prev, index]);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("dir", "items");
      formData.append("filename", file.name);

      try {
        const res = await fetch("/api/assets/upload", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) throw new Error("Upload failed");
      } catch (err) {
        console.error(err);
        alert("Image upload failed");
      } finally {
        setUploadingIndexes((prev) => prev.filter((i) => i !== index));
      }
    }

    try {
      const newDate = new Date().toISOString();
      const formattedlastModifiedDate = await formatDateForSnowflake(newDate);
      const mappedItems = {
        SqlData: newItems.map((item) => ({
          Item_Name: item.ITEM_NAME,
          Item_Description: item.ITEM_DESCRIPTION,
          Item_Type: item.ITEM_TYPE,
          Item_FileName: item.ITEM_FILENAME,
          Item_Market_Item_Name: item.ITEM_MARKET_ITEM_NAME,
          Item_Market_Value: item.ITEM_MARKET_VALUE,
          Item_Is_Active: item.ITEM_IS_ACTIVE ? "true" : "false",
          Last_Modified_Date: formattedlastModifiedDate,
          Last_Modified_By: email,
        })),
      };

      const res = await fetch(URL + "/api/snowflake/additem?type=additem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mappedItems),
      });
      const response = await res.json();
      const result = JSON.parse(response.data);

      if (result.Success) {
        //Reset
        setNewItems([]);
        setItemCount(0);
        await fetchItems();
        toast.success("Successfully added item(s)!");
      } else {
        toast.error(
          "Failed to add item: " + (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      alert("Error submitting items.");
    }
  };

  const handlePhotoChange = async (index: number, file?: File) => {
    if (!file) return;

    const customName = newItems[index]?.ITEM_FILENAME?.trim();
    const newFileName = customName
      ? `${customName}`
      : `item-${index}-${Date.now()}`;
    const renamedFile = new File([file], newFileName, { type: file.type });

    setUploadedPhotos((prev) => {
      const updated = [...prev];
      updated[index] = renamedFile;
      return updated;
    });
  };

  const handleRemoveExistingPhoto = (index: number) => {
    handlePhotoChange(index, undefined);
  };

  const isFormValid = newItems.every(
    (item) =>
      item.ITEM_NAME &&
      item.ITEM_DESCRIPTION &&
      item.ITEM_TYPE &&
      item.ITEM_FILENAME &&
      item.ITEM_MARKET_ITEM_NAME &&
      item.ITEM_MARKET_VALUE !== undefined &&
      item.ITEM_IS_ACTIVE !== undefined
  );

  const handleFormUpdate = async (e: React.FormEvent) => {
    e.preventDefault(); // prevent page reload
    await handleUpdate(); // wait for update to finish
    await fetchItems(); // then fetch updated items
  };

  const handleFormNameUpdate = async (e: React.FormEvent) => {
    e.preventDefault(); // prevent page reload
    await handleNameUpdate(); // wait for update to finish
    await fetchItems(); // then fetch updated items
  };

  //delete functions
  const toggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    setDeleteItems([]);
  };

  const handleDelete = async (deleteItems: Item[]) => {
    try {
      const mappedItems = {
        SqlData: deleteItems.map((item) => ({
          Item_Name: item.ITEM_NAME,
          Item_Market_Item_Name: item.ITEM_MARKET_ITEM_NAME,
        })),
      };

      const response = await fetch(
        URL + "/api/snowflake/additem?type=deleteitem",
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(mappedItems),
        }
      );
      await response.json();
      await fetchItems();
      //Reset
      setNewItems([]);
      setItemCount(0);
    } catch (error) {
      alert("Error deleting items.");
    }
  };

  const toggleItemSelection = (item: Item) => {
    setDeleteItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const confirmAndDelete = async () => {
    if (window.confirm("Are you sure you want to delete the selected items?")) {
      await handleDelete(deleteItems);
      setDeleteItems([]);
      setSelectionMode(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      {/* Edit Modal */}
      {isModalOpen && selectedItem && (
        <div className="fixed inset-0 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <div className="flex justify-between">
              <h3 className="text-xl font-bold mb-4">Edit Item</h3>
              <button
                type="button"
                className="px-4 py-2 bg-gray-300 rounded cursor-pointer"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
            </div>
            <form onSubmit={handleFormNameUpdate}>
              <label className="block mb-2">
                Description:
                <input
                  type="text"
                  className="w-full border px-3 py-2 mt-1 rounded"
                  value={selectedItem.ITEM_DESCRIPTION ?? ""}
                  onChange={(e) => {
                    const newValue = e.target.value;
                    setSelectedItem({
                      ...selectedItem,
                      ITEM_DESCRIPTION: newValue,
                    });

                    if (
                      tempItem &&
                      itemDesc
                        .filter((d) => d !== tempItem.ITEM_DESCRIPTION)
                        .includes(newValue)
                    ) {
                      setIsDuplicate(true);
                      toast.error(
                        "Another item has the same description (Display name)."
                      );
                    } else {
                      setIsDuplicate(false);
                    }
                  }}
                />
                {isDuplicate && (
                  <p className="text-red-500 text-sm mt-1">
                    This description already exists in another item.
                  </p>
                )}
              </label>
              <label className="block mb-2">
                Type:
                <select
                  className="w-full border px-3 py-2 mt-1 rounded"
                  value={selectedItem.ITEM_TYPE}
                  onChange={(e) =>
                    setSelectedItem({
                      ...selectedItem,
                      ITEM_TYPE: e.target.value,
                    })
                  }
                >
                  <option value="" disabled>
                    Select a type
                  </option>
                  {itemTypeOptions.map((option, index) => (
                    <option key={index} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center space-x-4 mt-1 mb-1">
                <span>Item is Active:</span>
                <label className="cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={selectedItem.ITEM_IS_ACTIVE}
                      onChange={(e) =>
                        setSelectedItem({
                          ...selectedItem,
                          ITEM_IS_ACTIVE: e.target.checked,
                        })
                      }
                    />
                    <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-blue-600 transition-colors duration-300"></div>
                    <span className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></span>
                  </div>
                </label>
              </label>
              <div className="mt-4 flex justify-end space-x-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
            {matchingItems.map((item, index) => (
              <form key={index} onSubmit={handleFormUpdate}>
                <label className="block mb-2">
                  Item Value Name:
                  <select
                    className="w-full border px-3 py-2 mt-1 rounded"
                    value={item.ITEM_MARKET_ITEM_NAME}
                    onChange={(e) =>
                      setSelectedItem({
                        ...item,
                        ITEM_MARKET_ITEM_NAME: e.target.value,
                      })
                    }
                  >
                    <option value="" disabled>
                      Select a reward
                    </option>
                    {itemOptions.map((option, idx) => (
                      <option key={idx} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block mb-2">
                  Item Market Value:
                  <input
                    type="number"
                    className="w-full border px-3 py-2 mt-1 rounded"
                    value={item.ITEM_MARKET_VALUE || ""}
                    onChange={(e) =>
                      setSelectedItem({
                        ...item,
                        ITEM_MARKET_VALUE: parseFloat(
                          e.target.value
                        ).toString(),
                      })
                    }
                  />
                </label>

                <div className="mt-4 flex justify-end space-x-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            ))}
          </div>
        </div>
      )}

      {/* Add item form */}

      <h2 className="text-2xl font-bold mt-4 mb-4">🛍️ Add Items 🛍️</h2>
      {loading && (
        <div className="flex justify-center items-center py-10">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-3 text-blue-500 font-medium">Loading...</span>
        </div>
      )}

      {error && (
        <div className="text-center text-red-500 font-medium py-4">{error}</div>
      )}

      {!loading && (
        <div>
          <label className="block mb-2 font-medium">
            How many items do you want to add?
          </label>
          <input
            type="number"
            min="1"
            value={itemCount || ""}
            onChange={handleCountChange}
            className="border border-black rounded px-3 py-2 mb-4 w-full"
          />

          <form onSubmit={handleSubmit} className="space-y-4">
            {newItems.map((item, index) => (
              <div key={index} className="border p-4 rounded bg-gray-50">
                <DropdownSelector
                  value={item.ITEM_NAME}
                  options={itemOptions}
                  onChange={(value) => {
                    handleItemChange(index, "ITEM_NAME", value);
                    if (nameMap[value]) {
                      const { description, type, filename, active } =
                        nameMap[value][0];
                      setNewItems((prevItems) => {
                        const updatedItems = [...prevItems];
                        updatedItems[index] = {
                          ...updatedItems[index],
                          ITEM_NAME: value,
                          ITEM_DESCRIPTION: description,
                          ITEM_TYPE: type,
                          ITEM_FILENAME: filename,
                          ITEM_IS_ACTIVE: active,
                        };
                        return updatedItems;
                      });
                    } else {
                      handleItemChange(index, "ITEM_FILENAME", `${value}.PNG`);
                    }
                  }}
                  placeholder="Select Name"
                  label={`Item ${index + 1} Name`}
                />
                <label className="block font-semibold mb-1">
                  Item Description
                </label>
                <input
                  value={item.ITEM_DESCRIPTION ?? ""}
                  type="text"
                  onChange={(e) =>
                    handleItemChange(index, "ITEM_DESCRIPTION", e.target.value)
                  }
                  className="border border-gray-300 rounded px-3 py-2 mb-2 w-full"
                  readOnly={!!nameMap[item.ITEM_NAME]}
                />
                <DropdownSelector
                  value={item.ITEM_TYPE}
                  options={itemTypeOptions}
                  onChange={(value) =>
                    handleItemChange(index, "ITEM_TYPE", value)
                  }
                  label="Item Type"
                  disabled={!!nameMap[item.ITEM_NAME]}
                />
                <label className="block font-semibold mb-1">File Name</label>
                <input
                  type="text"
                  value={item.ITEM_FILENAME ?? ""}
                  onChange={(e) =>
                    handleItemChange(index, "ITEM_FILENAME", e.target.value)
                  }
                  className="border border-gray-300 rounded px-3 py-2 mb-2 w-full"
                  readOnly={true}
                />
                {nameMap[item.ITEM_NAME] ? null : (
                  <ItemPhotoUpload
                    value={uploadedPhotos[index]}
                    onChange={(file) => handlePhotoChange(index, file)}
                    existingImageUrl={
                      item.ITEM_FILENAME ? `/items/${item.ITEM_FILENAME}` : null
                    }
                    onRemoveExisting={() => handleRemoveExistingPhoto(index)}
                  />
                )}
                {uploadingIndexes.includes(index) && (
                  <p className="text-sm text-gray-500">Uploading...</p>
                )}
                <label className="block mb-1">
                  <span className="font-semibold">Item Value Name</span>
                  <select
                    className="w-full border px-3 py-2 mt-1 rounded mb-2"
                    value={item.ITEM_MARKET_ITEM_NAME}
                    onChange={(e) =>
                      handleItemChange(
                        index,
                        "ITEM_MARKET_ITEM_NAME",
                        e.target.value
                      )
                    }
                  >
                    <option value="" disabled>
                      Select an item value
                    </option>
                    {itemOptions.map((option, index) => (
                      <option key={index} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block font-semibold mb-1">Item Value</label>
                <input
                  type="number"
                  value={item.ITEM_MARKET_VALUE}
                  onChange={(e) =>
                    handleItemChange(
                      index,
                      "ITEM_MARKET_VALUE",
                      Number(e.target.value)
                    )
                  }
                  className="border border-gray-300 rounded px-3 py-2 w-full mb-2"
                />
                <label className="flex items-center space-x-4 mt-1">
                  <span className="font-semibold">Item is Active</span>
                  <div
                    className={`relative ${
                      !!nameMap[item.ITEM_NAME]
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    title={
                      !!nameMap[item.ITEM_NAME]
                        ? "Auto-filled item cannot be toggled"
                        : ""
                    }
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={item.ITEM_IS_ACTIVE}
                      onChange={(e) =>
                        handleItemChange(
                          index,
                          "ITEM_IS_ACTIVE",
                          e.target.checked
                        )
                      }
                      disabled={!!nameMap[item.ITEM_NAME]}
                    />
                    <div
                      className={`w-11 h-6 rounded-full transition-colors duration-300 ${
                        item.ITEM_IS_ACTIVE ? "bg-blue-600" : "bg-gray-300"
                      }`}
                    ></div>
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-300 ${
                        item.ITEM_IS_ACTIVE ? "translate-x-5" : ""
                      }`}
                    ></span>
                  </div>
                </label>
              </div>
            ))}

            {items.length > 0 && (
              <button
                type="submit"
                className={`px-4 py-2 rounded cursor-pointer ${
                  isFormValid
                    ? "bg-yellow-100 text-black hover:bg-blue-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
                disabled={!isFormValid}
              >
                Submit Items
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
