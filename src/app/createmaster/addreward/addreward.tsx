"use client";

import React, { useState, useEffect } from "react";
import { formatDateForSnowflake } from "@/components/dateformater";
import DropdownSelector from "@/components/Dropdown";
import { toast } from "sonner";

type RewardEntry = {
  name: string;
  description: string;
  rankFrom: number;
  rankTo: number;
  itemName: string;
  itemAmount: number;
};

type Reward = {
  LEADERBOARD_REWARD_NAME: string;
  LEADERBOARD_REWARD_DESCRIPTION: string;
  LEADERBOARD_REWARD_RANK_FROM: number;
  LEADERBOARD_REWARD_RANK_TO: number;
  LEADERBOARD_REWARD_ITEM_NAME: string;
  LEADERBOARD_REWARD_ITEM_AMOUNT: number;
  LAST_MODIFIED_DATE: string;
};

type RewardWithIndex = Reward & { originalIndex: number };

type GroupedRewards = {
  [rewardName: string]: {
    description: string;
    records: RewardWithIndex[];
  };
};

export default function LeaderboardRewards({
  email,
  itemOptions,
}: {
  email: string;
  itemOptions: string[];
}) {
  const [rewards, setRewards] = useState<RewardWithIndex[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  //for adding
  const [entries, setEntries] = useState<RewardEntry[]>([]);

  //for editing
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<RewardWithIndex[] | null>(
    null
  );
  const [selectedGroupName, setSelectedGroupName] = useState<string>("");
  const [selectedGroupDescription, setSelectedGroupDescription] =
    useState<string>("");
  const [nameDesc, setNameDesc] = useState<Record<string, string>>({});
  const [nameOptions, setNameOptions] = useState<string[]>([]);

  //for grouping
  const [groupedRewards, setGroupedRewards] = useState<GroupedRewards>({});
  const [originalGroupedRewards, setOriginalGroupedRewards] =
    useState<GroupedRewards>({});
  const [expandedGroups, setExpandedGroups] = useState<{
    [key: string]: boolean;
  }>({});

  //data
  const fetchRewards = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/snowflake/addreward?type=getreward");
      const json = await res.json();
      const parsedData = JSON.parse(json.data);
      const data = parsedData.Result_Data || [];

      setRewards(data);
      setNameOptions([
        ...new Set(data.map((row: Reward) => row.LEADERBOARD_REWARD_NAME)),
      ] as string[]);
      setNameDesc(
        data.reduce((acc: Record<string, string>, row: Reward) => {
          acc[row.LEADERBOARD_REWARD_NAME] = row.LEADERBOARD_REWARD_DESCRIPTION;
          return acc;
        }, {})
      );
      initializeFirstEntry();
    } catch (err) {
      setError("Failed to fetch boards.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRewards();
  }, []);

  useEffect(() => {
    if (rewards && rewards.length > 0) {
      const grouped = rewards.reduce(
        (acc: GroupedRewards, reward: Reward, index: number) => {
          const name = reward.LEADERBOARD_REWARD_NAME;
          if (!acc[name]) {
            acc[name] = {
              description: reward.LEADERBOARD_REWARD_DESCRIPTION,
              records: [],
            };
          }
          const groupIndex = acc[name].records.length;
          acc[name].records.push({
            ...reward,
            originalIndex: groupIndex,
          } as RewardWithIndex);
          return acc;
        },
        {}
      );
      setGroupedRewards(grouped);
      setOriginalGroupedRewards(grouped);
    }
  }, [rewards]);

  //add reward
  const initializeFirstEntry = () => {
    const defaultName = "SYSTEM_REWARD";

    setEntries([
      {
        name: defaultName,
        description: "",
        rankFrom: 1,
        rankTo: 1,
        itemName: "",
        itemAmount: 0,
      },
    ]);
  };
  const addEntry = () => {
    const defaultName = "SYSTEM_REWARD";

    setEntries((prev) => [
      ...prev,
      {
        name: defaultName,
        description: "",
        rankFrom: 1,
        rankTo: 1,
        itemName: "",
        itemAmount: 0,
      },
    ]);
  };

  const deleteEntry = (index: number) => {
    if (entries.length === 1) return; // Prevent deleting the last entry
    setEntries((prev) => prev.filter((_, i) => i !== index));
  };

  const updateEntry = (
    i: number,
    field: keyof RewardEntry,
    value: string | number
  ) => {
    const updated = [...entries];
    updated[i][field] = value as never;

    setEntries(updated);
  };

  const handleSubmit = async () => {
    const sqlData = entries.map((entry) => ({
      Leaderboard_Reward_Name: entry.name,
      Leaderboard_Reward_Description: entry.description,
      Leaderboard_Reward_Rank_From: entry.rankFrom,
      Leaderboard_Reward_Rank_To: entry.rankTo,
      Leaderboard_Reward_Item_Name: entry.itemName,
      Leaderboard_Reward_Item_Amount: entry.itemAmount,
      Last_Modified_By: email,
    }));

    try {
      const res = await fetch("/api/snowflake/addreward?type=addreward", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ SqlData: sqlData }),
      });

      const response = await res.json();
      const result = JSON.parse(response.data);
      if (result.Success) {
        setEntries([]);
        fetchRewards();
        toast.success("Reward(s) successfully added!");
      } else {
        toast.error(
          "Failed to add reward(s): " + (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      console.error("Error adding board:", error);
    }
  };

  //edit reward
  const handleInputChange = (
    groupName: string,
    index: number,
    field: keyof Reward,
    value: string | number
  ) => {
    setGroupedRewards((prev) => ({
      ...prev,
      [groupName]: {
        ...prev[groupName],
        records: prev[groupName].records.map((item, i) =>
          i === index
            ? { ...item, [field]: value, originalIndex: item.originalIndex }
            : item
        ),
      },
    }));
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupedRewards || !originalGroupedRewards) return;
    // get original
    const rewardPromises = Object.entries(groupedRewards)
      .filter(([name]) => expandedGroups[name])
      .flatMap(([groupName, group]) =>
        group.records.map(async (reward) => {
          const original =
            originalGroupedRewards[groupName]?.records[reward.originalIndex];

          const dateFromdb =
            original?.LAST_MODIFIED_DATE || new Date().toISOString();
          const localDate = new Date(
            new Date(dateFromdb).getTime() -
              new Date(dateFromdb).getTimezoneOffset() * 60000
          ).toISOString();
          const date = await formatDateForSnowflake(localDate);

          return {
            //original values for change tracking
            Leaderboard_Reward_Name: original?.LEADERBOARD_REWARD_NAME,
            Leaderboard_Reward_Description:
              original?.LEADERBOARD_REWARD_DESCRIPTION,
            Leaderboard_Reward_Rank_From:
              original?.LEADERBOARD_REWARD_RANK_FROM,
            Leaderboard_Reward_Rank_To: original?.LEADERBOARD_REWARD_RANK_TO,
            Leaderboard_Reward_Item_Name:
              original?.LEADERBOARD_REWARD_ITEM_NAME,
            Leaderboard_Reward_Item_Amount:
              original?.LEADERBOARD_REWARD_ITEM_AMOUNT,
            Last_Modified_Date: date,
            Last_Modified_By: email,

            //new values
            Change_Reward_Name: reward.LEADERBOARD_REWARD_NAME,
            Change_Reward_Description: reward.LEADERBOARD_REWARD_DESCRIPTION,
            Change_Reward_Rank_From: reward.LEADERBOARD_REWARD_RANK_FROM,
            Change_Reward_Rank_To: reward.LEADERBOARD_REWARD_RANK_TO,
            Change_Reward_Item_Name: reward.LEADERBOARD_REWARD_ITEM_NAME,
            Change_Reward_Item_Amount: reward.LEADERBOARD_REWARD_ITEM_AMOUNT,
          };
        })
      );

    const allRewards = await Promise.all(rewardPromises);

    try {
      const res = await fetch("/api/snowflake/addreward?type=editreward", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          SqlData: allRewards,
        }),
      });

      const response = await res.json();
      const result = JSON.parse(response.data);
      if (result.Success) {
        fetchRewards();
        toast.success("Reward successfully updated!");
      } else {
        toast.error(
          "Failed to update reward: " + (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      console.error("Error updating leaderboard reward:", error);
    }
  };

  //for name edit
  const handleGroupEdit = (
    name: string,
    group: { description: string; records: RewardWithIndex[] }
  ) => {
    setSelectedGroupName(name);
    setSelectedGroupDescription(group.description);
    setSelectedGroup(group.records);
    setIsGroupModalOpen(true);
  };

  const handleNameUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroup || selectedGroup.length === 0) return;

    try {
      const formattedUpdates = await Promise.all(
        selectedGroup.map(async (reward) => {
          const localDate = new Date(
            new Date(reward.LAST_MODIFIED_DATE).getTime() -
              new Date(reward.LAST_MODIFIED_DATE).getTimezoneOffset() * 60000
          ).toISOString();

          const date = await formatDateForSnowflake(localDate);

          return {
            Leaderboard_Reward_Name: reward.LEADERBOARD_REWARD_NAME,
            Leaderboard_Reward_Description:
              reward.LEADERBOARD_REWARD_DESCRIPTION,
            Leaderboard_Reward_Rank_From: reward.LEADERBOARD_REWARD_RANK_FROM,
            Leaderboard_Reward_Rank_To: reward.LEADERBOARD_REWARD_RANK_TO,
            Leaderboard_Reward_Item_Name: reward.LEADERBOARD_REWARD_ITEM_NAME,
            Leaderboard_Reward_Item_Amount:
              reward.LEADERBOARD_REWARD_ITEM_AMOUNT,
            Last_Modified_Date: date,
            Last_Modified_By: email,
            Change_Reward_Name: selectedGroupName,
            Change_Reward_Description: selectedGroupDescription,
            Change_Reward_Rank_From: reward.LEADERBOARD_REWARD_RANK_FROM,
            Change_Reward_Rank_To: reward.LEADERBOARD_REWARD_RANK_TO,
            Change_Reward_Item_Name: reward.LEADERBOARD_REWARD_ITEM_NAME,
            Change_Reward_Item_Amount: reward.LEADERBOARD_REWARD_ITEM_AMOUNT,
          };
        })
      );

      const res = await fetch("/api/snowflake/addreward?type=editreward", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ SqlData: formattedUpdates }),
      });

      const response = await res.json();
      const result = JSON.parse(response.data);
      if (result.Success) {
        setIsGroupModalOpen(false);
        fetchRewards();
        toast.success("Name(s) / Description(s) successfully updated!");
      } else {
        toast.error(
          "Failed to update name(s) / description(s): " +
            (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      console.error("Error updating leaderboard rewards:", error);
    }
  };

  //delete reward
  const handleDelete = async (
    name: string,
    group: {
      description: string;
      records: RewardWithIndex[];
    }
  ) => {
    setSelectedGroup(group.records);
    if (!selectedGroup || selectedGroup.length === 0) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete all records for this reward?"
    );
    if (!confirmDelete) return;

    try {
      const formattedUpdates = selectedGroup.map((reward) => {
        const original =
          originalGroupedRewards[name]?.records[reward.originalIndex];
        return {
          Leaderboard_Reward_Name: original.LEADERBOARD_REWARD_NAME,
          Leaderboard_Reward_Description:
            original.LEADERBOARD_REWARD_DESCRIPTION,
          Leaderboard_Reward_Rank_From: original.LEADERBOARD_REWARD_RANK_FROM,
          Leaderboard_Reward_Rank_To: original.LEADERBOARD_REWARD_RANK_TO,
          Leaderboard_Reward_Item_Name: original.LEADERBOARD_REWARD_ITEM_NAME,
        };
      });
      const res = await fetch("/api/snowflake/addreward?type=deletereward", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ SqlData: formattedUpdates }),
      });

      const response = await res.json();
      const result = JSON.parse(response.data);
      if (result.Success) {
        fetchRewards();
        toast.success("Reward successfully deleted!");
      } else {
        toast.error(
          "Failed to delete reward: " + (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      console.error("Error deleting leaderboard reward:", error);
    }
  };

  //delete one record of reward
  const handleOneDelete = async (r: Reward) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${r.LEADERBOARD_REWARD_NAME} -> Rank From: ${r.LEADERBOARD_REWARD_RANK_FROM}, Rank To: ${r.LEADERBOARD_REWARD_RANK_TO}, Item Name: ${r.LEADERBOARD_REWARD_ITEM_NAME}"?`
    );
    if (confirmDelete) {
      try {
        const res = await fetch("/api/snowflake/addreward?type=deletereward", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            SqlData: [
              {
                Leaderboard_Reward_Name: r.LEADERBOARD_REWARD_NAME,
                Leaderboard_Reward_Rank_From: r.LEADERBOARD_REWARD_RANK_FROM,
                Leaderboard_Reward_Rank_To: r.LEADERBOARD_REWARD_RANK_TO,
                Leaderboard_Reward_Item_Name: r.LEADERBOARD_REWARD_ITEM_NAME,
              },
            ],
          }),
        });

        const response = await res.json();
        const result = JSON.parse(response.data);
        if (result.Success) {
          fetchRewards();
          toast.success("Reward successfuly deleted!");
        } else {
          toast.error(
            "Failed to delete reward: " +
              (result.Error_Message?.join(", ") || "")
          );
        }
      } catch (error) {
        console.error("Error deleting leaderboard reward: ", error);
      }
      fetchRewards();
    }
  };

  return (
    //Summary
    <div className="p-6 mx-auto">
      <h2 className="text-2xl font-bold mb-4">Leaderboard Rewards Summary</h2>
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
        <table className="w-full bg-white border border-gray-200 shadow-md rounded-lg text-black">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2 w-1/7">Rank From</th>
              <th className="border px-4 py-2 w-1/7">Rank To</th>
              <th className="border px-4 py-2 w-2/7">Item Name</th>
              <th className="border px-4 py-2 w-1/7">Item Amount</th>
              <th className="border px-4 py-2 w-1/7">Delete</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(groupedRewards).map(([name, group], groupIndex) => (
              <React.Fragment key={groupIndex}>
                <tr className="bg-gray-50">
                  <td className="border px-4 py-2" colSpan={5}>
                    <div className="flex items-center justify-center gap-x-4 w-full">
                      <div className="text-left w-64">
                        <div className="text-base font-semibold">{name}</div>
                        <div className="text-xs text-gray-600">
                          {group.description}
                        </div>
                        <div
                          className="text-blue-500 text-xs mt-1 cursor-pointer"
                          onClick={() =>
                            setExpandedGroups((prev) => ({
                              ...prev,
                              [name]: !prev[name],
                            }))
                          }
                        >
                          {expandedGroups[name]
                            ? "Click to collapse ▲"
                            : "Click to expand ▼"}
                        </div>
                      </div>
                      <div>
                        {!expandedGroups[name] && (
                          <div className="flex items-center justify-center gap-x-1">
                            <button
                              className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 cursor-pointer"
                              onClick={(e) => handleGroupEdit(name, group)}
                            >
                              Edit Name
                            </button>
                            <button
                              className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 cursor-pointer"
                              onClick={(e) => handleDelete(name, group)}
                            >
                              Delete Reward
                            </button>
                          </div>
                        )}
                        {expandedGroups[name] && (
                          <div className="flex items-center justify-center gap-x-1">
                            <button
                              className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 cursor-pointer"
                              onClick={handleUpdate}
                            >
                              Save
                            </button>
                            <button
                              className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 cursor-pointer"
                              onClick={(e) =>
                                setGroupedRewards(originalGroupedRewards)
                              }
                            >
                              Revert
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
                {expandedGroups[name] &&
                  group.records.map((reward, index) => (
                    <tr key={index} className="hover:bg-gray-100 text-sm">
                      <td className="border px-4 py-2">
                        <input
                          type="number"
                          value={reward.LEADERBOARD_REWARD_RANK_FROM}
                          onChange={(e) =>
                            handleInputChange(
                              name,
                              index,
                              "LEADERBOARD_REWARD_RANK_FROM",
                              e.target.value
                            )
                          }
                        />
                      </td>
                      <td className="border px-4 py-2">
                        <input
                          type="number"
                          value={reward.LEADERBOARD_REWARD_RANK_TO}
                          onChange={(e) =>
                            handleInputChange(
                              name,
                              index,
                              "LEADERBOARD_REWARD_RANK_TO",
                              e.target.value
                            )
                          }
                        />
                      </td>
                      <td className="border px-4 py-2">
                        <select
                          value={reward.LEADERBOARD_REWARD_ITEM_NAME}
                          onChange={(e) =>
                            handleInputChange(
                              name,
                              index,
                              "LEADERBOARD_REWARD_ITEM_NAME",
                              e.target.value
                            )
                          }
                        >
                          <option value="" disabled>
                            Select an item
                          </option>
                          {itemOptions.map((item, index) => (
                            <option key={index} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="border px-4 py-2">
                        <input
                          type="number"
                          value={reward.LEADERBOARD_REWARD_ITEM_AMOUNT}
                          onChange={(e) =>
                            handleInputChange(
                              name,
                              index,
                              "LEADERBOARD_REWARD_ITEM_AMOUNT",
                              e.target.value
                            )
                          }
                        />
                      </td>
                      <td className="border px-4 py-2">
                        <button
                          onClick={() => handleOneDelete(reward)}
                          className="text-red-600 hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      )}

      {/*Edit GROUP modal*/}
      {isGroupModalOpen && selectedGroup && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">
              Edit Name and Description
            </h2>
            <form onSubmit={handleNameUpdate}>
              <label className="block mb-2">
                Reward Name:
                <input
                  type="text"
                  className="w-full border px-3 py-2 mt-1 rounded"
                  value={selectedGroupName}
                  onChange={(e) => setSelectedGroupName(e.target.value)}
                />
              </label>
              <label className="block mb-2">
                Description:
                <input
                  type="text"
                  className="w-full border px-3 py-2 mt-1 rounded"
                  value={selectedGroupDescription}
                  onChange={(e) => setSelectedGroupDescription(e.target.value)}
                />
              </label>
              <div className="mt-4 flex justify-end space-x-2">
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-300 rounded cursor-pointer"
                  onClick={() => setIsGroupModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/*Add Reward*/}
      <h1 className="text-2xl font-bold mb-6 mt-6">
        Create Leaderboard Rewards
      </h1>
      {entries.map((entry, i) => (
        <div
          key={i}
          className="border p-4 mb-4 rounded-lg shadow-md bg-white relative"
        >
          {entries.length > 1 && (
            <button
              onClick={() => deleteEntry(i)}
              className="absolute top-2 right-3 text-red-500 hover:text-red-700"
              title="Delete this entry"
            >
              ✕
            </button>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <DropdownSelector
                value={selectedGroupName}
                options={nameOptions}
                onChange={(newValue) => {
                  updateEntry(i, "name", newValue);
                  if (nameDesc[newValue]) {
                    updateEntry(i, "description", nameDesc[newValue]);
                  }
                }}
                placeholder="Select a reward name"
                label={"Reward Name"}
              />
            </div>
            <div>
              <label className="block font-semibold">Description</label>
              <input
                type="text"
                value={entry.description}
                onChange={(e) => updateEntry(i, "description", e.target.value)}
                className="w-full border rounded px-3 py-2 mt-1"
                readOnly={!!nameDesc[entry.name]}
              />
            </div>
            <div>
              <label className="block font-semibold">Rank From</label>
              <input
                type="number"
                value={entry.rankFrom}
                onChange={(e) => updateEntry(i, "rankFrom", e.target.value)}
                className="w-full border rounded px-3 py-2 mt-1"
              />
            </div>
            <div>
              <label className="block font-semibold">Rank To</label>
              <input
                type="number"
                value={entry.rankTo}
                onChange={(e) => updateEntry(i, "rankTo", e.target.value)}
                className="w-full border rounded px-3 py-2 mt-1"
              />
            </div>
            <div>
              <label className="block font-semibold">Item Name</label>
              <select
                value={entry.itemName}
                onChange={(e) => updateEntry(i, "itemName", e.target.value)}
                className="w-full border rounded px-3 py-2 mt-1"
              >
                <option value="">-- Select Item --</option>
                {itemOptions.map((item, idx) => (
                  <option key={idx} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold">Item Amount</label>
              <input
                type="number"
                value={entry.itemAmount}
                onChange={(e) => updateEntry(i, "itemAmount", e.target.value)}
                className="w-full border rounded px-3 py-2 mt-1"
              />
            </div>
          </div>
        </div>
      ))}
      <div className="flex justify-between items-center mt-6">
        <button
          onClick={addEntry}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 cursor-pointer"
        >
          + Add Another
        </button>
        <button
          onClick={handleSubmit}
          className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600 cursor-pointer"
        >
          {entries.length === 1 ? "Submit" : "Submit All"}
        </button>
      </div>
    </div>
  );
}
