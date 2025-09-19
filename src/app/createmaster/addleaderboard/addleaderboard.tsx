"use client";

import { useState, useEffect } from "react";
import DropdownSelector from "@/components/Dropdown";
import { formatDateForSnowflake } from "@/components/dateformater";
import { toast } from "sonner";

type LeaderboardEntry = {
  name: string;
  description: string;
  periodFrom: string;
  periodTo: string;
  type: string;
  rewardName: string;
  displayUnit: string;
  useSuggestedType: boolean;
};

type Leaderboard = {
  LEADERBOARD_NAME: string;
  LEADERBOARD_DESCRIPTION: string;
  LEADERBOARD_PERIOD_FROM: string;
  LEADERBOARD_PERIOD_TO: string;
  LEADERBOARD_TYPE: string;
  LEADERBOARD_REWARD_NAME: string;
  LEADERBOARD_DISPLAY_UNIT: string;
  LEADERBOARD_IS_ACTIVE: boolean;
  LAST_MODIFIED_DATE: string;
};

export default function AddLeaderboard({
  email,
  rewardOptions,
}: {
  email: string;
  rewardOptions: string[];
}) {
  const [leaderboards, setBoards] = useState<Leaderboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  //for adding
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [leaderboardCount, setLeaderboardCount] = useState<number>(0);
  const [boardTypeOptions, setBoardTypeOptions] = useState<string[]>([]);

  //for editing
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLeaderboard, setSelectedLeaderboard] =
    useState<Leaderboard | null>(null);

  //data
  const fetchBoards = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/snowflake/addleaderboard?type=getboard");
      const json = await res.json();
      const parsedData = JSON.parse(json.data);
      const data = parsedData.Result_Data || [];

      setBoards(data);
      setLeaderboardCount(data.length);
      initializeFirstEntry(data.length + 1);
      setBoardTypeOptions([
        ...new Set(data.map((row: Leaderboard) => row.LEADERBOARD_TYPE)),
      ] as string[]);
    } catch (err) {
      setError("Failed to fetch boards.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  //add board
  const initializeFirstEntry = (index: number) => {
    const defaultName = `SYSTEM_LEADERBOARD_${String(index).padStart(2, "0")}`;
    const defaultType = `${String(index).padStart(
      2,
      "0"
    )}_leaderboarddescription`;

    setEntries([
      {
        name: defaultName,
        description: "",
        periodFrom: "",
        periodTo: "",
        type: defaultType,
        rewardName: "",
        displayUnit: "",
        useSuggestedType: true,
      },
    ]);
  };

  const addEntry = () => {
    const index = leaderboardCount + entries.length + 1;
    const defaultName = `SYSTEM_LEADERBOARD_${String(index).padStart(2, "0")}`;
    const defaultType = `${String(index).padStart(
      2,
      "0"
    )}_leaderboarddescription`;

    setEntries((prev) => [
      ...prev,
      {
        name: defaultName,
        description: "",
        periodFrom: "",
        periodTo: "",
        type: defaultType,
        rewardName: "",
        displayUnit: "",
        useSuggestedType: true,
      },
    ]);
  };

  const deleteEntry = (index: number) => {
    if (entries.length === 1) return; // Prevent deleting the last entry
    setEntries((prev) => prev.filter((_, i) => i !== index));
  };

  const updateEntry = (
    i: number,
    field: keyof LeaderboardEntry,
    value: string | boolean
  ) => {
    const updated = [...entries];
    updated[i][field] = value as never;

    if (field === "description" && updated[i].useSuggestedType) {
      const index = leaderboardCount + i + 1;
      const formatted = `${String(index).padStart(2, "0")}_${value}`
        .toUpperCase()
        .replace(/\s+/g, "_");
      updated[i].type = formatted;
    }
    setEntries(updated);
  };

  const handleSubmit = async () => {
    const sqlData = entries.map((entry) => ({
      Leaderboard_Name: entry.name,
      Leaderboard_Description: entry.description,
      Leaderboard_Period_From: entry.periodFrom.replace("-", ""),
      Leaderboard_Period_To: entry.periodTo.replace("-", ""),
      Leaderboard_Type: entry.type,
      Leaderboard_Reward_Name: entry.rewardName,
      Leaderboard_Display_Unit: entry.displayUnit,
      Leaderboard_Is_Active: "false",
      Last_Modified_By: email,
    }));

    try {
      const res = await fetch("/api/snowflake/addleaderboard?type=addboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ SqlData: sqlData }),
      });

      const response = await res.json();
      const result = JSON.parse(response.data);

      if (result.Success) {
        setEntries([]);
        await fetchBoards();
        toast.success("Board added successfully!");
      } else {
        toast.error(
          "Failed to add board: " + (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      console.error("Error adding board:", error);
    }
  };

  //edit board
  const handleEdit = async (lb: Leaderboard) => {
    setSelectedLeaderboard({
      ...lb,
      LEADERBOARD_DISPLAY_UNIT: lb.LEADERBOARD_DISPLAY_UNIT ?? "", //to account for empty display unit
    });

    setIsModalOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeaderboard) return;

    const localDate = new Date(
      new Date(selectedLeaderboard.LAST_MODIFIED_DATE).getTime() -
        new Date(selectedLeaderboard.LAST_MODIFIED_DATE).getTimezoneOffset() *
          60000
    ).toISOString();

    const date = await formatDateForSnowflake(localDate);

    try {
      const res = await fetch("/api/snowflake/addleaderboard?type=editboard", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          SqlData: [
            {
              Leaderboard_Name: selectedLeaderboard.LEADERBOARD_NAME,
              Leaderboard_Description:
                selectedLeaderboard.LEADERBOARD_DESCRIPTION,
              Leaderboard_Period_From:
                selectedLeaderboard.LEADERBOARD_PERIOD_FROM.replace("-", ""),
              Leaderboard_Period_To:
                selectedLeaderboard.LEADERBOARD_PERIOD_TO.replace("-", ""),
              Leaderboard_Type: selectedLeaderboard.LEADERBOARD_TYPE,
              Leaderboard_Reward_Name:
                selectedLeaderboard.LEADERBOARD_REWARD_NAME,
              Leaderboard_Display_Unit:
                selectedLeaderboard.LEADERBOARD_DISPLAY_UNIT,
              Leaderboard_Is_Active:
                selectedLeaderboard.LEADERBOARD_IS_ACTIVE.toString(),
              Last_Modified_Date: date,
              Last_Modified_By: email,
            },
          ],
        }),
      });

      const response = await res.json();
      const result = JSON.parse(response.data);

      if (result.Success) {
        await fetchBoards();
        setIsModalOpen(false);
        toast.success("Board successfully updated!");
      } else {
        toast.error(
          "Failed to update board: " + (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      console.error("Error updating leaderboard:", error);
    }
  };

  const toggleActiveStatus = async (lb: Leaderboard) => {
    //for UI changes
    const updatedStatus = !lb.LEADERBOARD_IS_ACTIVE;
    const updatedLeaderboard = { ...lb, LEADERBOARD_IS_ACTIVE: updatedStatus };
    setBoards((prev) =>
      prev.map((item) =>
        item.LEADERBOARD_NAME === lb.LEADERBOARD_NAME
          ? updatedLeaderboard
          : item
      )
    );

    const localDate = new Date(
      new Date(lb.LAST_MODIFIED_DATE).getTime() -
        new Date(lb.LAST_MODIFIED_DATE).getTimezoneOffset() * 60000
    ).toISOString();
    const date = await formatDateForSnowflake(localDate);

    try {
      const res = await fetch("/api/snowflake/addleaderboard?type=editboard", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          SqlData: [
            {
              Leaderboard_Name: lb.LEADERBOARD_NAME,
              Leaderboard_Description: lb.LEADERBOARD_DESCRIPTION,
              Leaderboard_Period_From: lb.LEADERBOARD_PERIOD_FROM.replace(
                "-",
                ""
              ),
              Leaderboard_Period_To: lb.LEADERBOARD_PERIOD_TO.replace("-", ""),
              Leaderboard_Type: lb.LEADERBOARD_TYPE,
              Leaderboard_Reward_Name: lb.LEADERBOARD_REWARD_NAME,
              Leaderboard_Display_Unit: lb.LEADERBOARD_DISPLAY_UNIT,
              Leaderboard_Is_Active: updatedStatus.toString(),
              Last_Modified_Date: date,
              Last_Modified_By: email,
            },
          ],
        }),
      });

      const response = await res.json();
      const result = JSON.parse(response.data);
      if (result.Success) {
        toast.success(
          `Toggled active status for ${lb.LEADERBOARD_NAME} to ${updatedStatus}`
        );
        fetchBoards();
      } else {
        toast.error(
          `Failed to update active status for ${lb.LEADERBOARD_NAME}: ` +
            (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      console.error("Error toggling active status:", error);
      setBoards((prev) =>
        prev.map((item) =>
          item.LEADERBOARD_NAME === lb.LEADERBOARD_NAME ? lb : item
        )
      );
    }
  };

  //delete board
  const handleDelete = async (lb: Leaderboard) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${lb.LEADERBOARD_NAME}"?`
    );
    if (confirmDelete) {
      try {
        const res = await fetch(
          "/api/snowflake/addleaderboard?type=deleteboard",
          {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              SqlData: [{ Leaderboard_Name: lb.LEADERBOARD_NAME }],
            }),
          }
        );

        const response = await res.json();
        const result = JSON.parse(response.data);
        if (result.Success) {
          fetchBoards();
          toast.success(`Deleted leaderboard: ${lb.LEADERBOARD_NAME}`);
        } else {
          toast.error(
            `Failed to delete leaderboard: ${lb.LEADERBOARD_NAME}` +
              (result.Error_Message?.join(", ") || "")
          );
        }
      } catch (error) {
        console.error("Error deleting leaderboard: ", error);
      }
    }
  };

  return (
    //Summary
    <div className="p-6 mx-auto">
      <h1 className="text-2xl font-bold mb-6">Leaderboard Summary</h1>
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
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 shadow-md rounded-lg text-black">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="px-4 py-3 border-b">Leaderboard Name</th>
                <th className="px-4 py-3 border-b">Description</th>
                <th className="px-4 py-3 border-b">Period From</th>
                <th className="px-4 py-3 border-b">Period To</th>
                <th className="px-4 py-3 border-b">Type</th>
                <th className="px-4 py-3 border-b">Reward Name</th>
                <th className="px-4 py-3 border-b">Display Unit</th>
                <th className="px-4 py-3 border-b">Actions</th>
                <th className="px-4 py-3 border-b">Active</th>
              </tr>
            </thead>
            <tbody>
              {leaderboards.length > 0 ? (
                leaderboards.map((lb, index) => (
                  <tr key={index} className="hover:bg-gray-100 text-sm">
                    <td className="px-4 py-3 border-b">
                      {lb.LEADERBOARD_NAME}
                    </td>
                    <td className="px-4 py-3 border-b">
                      {lb.LEADERBOARD_DESCRIPTION}
                    </td>
                    <td className="px-4 py-3 border-b">
                      {lb.LEADERBOARD_PERIOD_FROM}
                    </td>
                    <td className="px-4 py-3 border-b">
                      {lb.LEADERBOARD_PERIOD_TO}
                    </td>
                    <td className="px-4 py-3 border-b">
                      {lb.LEADERBOARD_TYPE}
                    </td>
                    <td className="px-4 py-3 border-b">
                      {lb.LEADERBOARD_REWARD_NAME}
                    </td>
                    <td className="px-4 py-3 border-b">
                      {lb.LEADERBOARD_DISPLAY_UNIT}
                    </td>
                    <td className="px-4 py-3 border-b">
                      <button
                        className="text-blue-600 hover:underline mr-2 cursor-pointer"
                        onClick={() => handleEdit(lb)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-red-600 hover:underline cursor-pointer"
                        onClick={() => handleDelete(lb)}
                      >
                        Delete
                      </button>
                    </td>
                    <td className="px-4 py-3 border-b text-center">
                      <div className="flex flex-col items-center space-y-1">
                        <span className="ml-2 text-sm">
                          {lb.LEADERBOARD_IS_ACTIVE ? "Active" : "Inactive"}
                        </span>
                        <label className="cursor-pointer">
                          <div className="relative">
                            <input
                              type="checkbox"
                              className="sr-only peer"
                              checked={lb.LEADERBOARD_IS_ACTIVE}
                              onChange={() => toggleActiveStatus(lb)}
                            />
                            <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-blue-600 transition-colors duration-300"></div>
                            <span className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></span>
                          </div>
                        </label>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-gray-500">
                    No leaderboards found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/*Edit modal*/}
      {isModalOpen && selectedLeaderboard && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Edit Leaderboard</h2>
            <form onSubmit={handleUpdate}>
              <label className="block mb-2">
                Name:
                <input
                  type="text"
                  className="w-full border px-3 py-2 mt-1 rounded"
                  value={selectedLeaderboard.LEADERBOARD_NAME}
                  onChange={(e) =>
                    setSelectedLeaderboard({
                      ...selectedLeaderboard,
                      LEADERBOARD_NAME: e.target.value,
                    })
                  }
                />
              </label>
              <label className="block mb-2">
                Description:
                <input
                  type="text"
                  className="w-full border px-3 py-2 mt-1 rounded"
                  value={selectedLeaderboard.LEADERBOARD_DESCRIPTION}
                  onChange={(e) =>
                    setSelectedLeaderboard({
                      ...selectedLeaderboard,
                      LEADERBOARD_DESCRIPTION: e.target.value,
                    })
                  }
                />
              </label>
              <label className="block mb-2">
                {" "}
                Period From:
                <input
                  type="month"
                  className="w-full border px-3 py-2 mt-1 rounded hover:cursor-pointer"
                  value={
                    selectedLeaderboard.LEADERBOARD_PERIOD_FROM.length === 6
                      ? `${selectedLeaderboard.LEADERBOARD_PERIOD_FROM.slice(
                          0,
                          4
                        )}-${selectedLeaderboard.LEADERBOARD_PERIOD_FROM.slice(
                          4,
                          6
                        )}`
                      : selectedLeaderboard.LEADERBOARD_PERIOD_FROM
                  }
                  onChange={(e) =>
                    setSelectedLeaderboard({
                      ...selectedLeaderboard,
                      LEADERBOARD_PERIOD_FROM: e.target.value,
                    })
                  }
                />{" "}
              </label>
              <label className="block mb-2">
                {" "}
                Period To:
                <input
                  type="month"
                  className="w-full border px-3 py-2 mt-1 rounded hover:cursor-pointer"
                  value={
                    selectedLeaderboard.LEADERBOARD_PERIOD_TO.length === 6
                      ? `${selectedLeaderboard.LEADERBOARD_PERIOD_TO.slice(
                          0,
                          4
                        )}-${selectedLeaderboard.LEADERBOARD_PERIOD_TO.slice(
                          4,
                          6
                        )}`
                      : selectedLeaderboard.LEADERBOARD_PERIOD_TO
                  }
                  onChange={(e) =>
                    setSelectedLeaderboard({
                      ...selectedLeaderboard,
                      LEADERBOARD_PERIOD_TO: e.target.value,
                    })
                  }
                />{" "}
              </label>
              <label className="block mb-2">
                Type:
                <select
                  className="w-full border px-3 py-2 mt-1 rounded"
                  value={selectedLeaderboard.LEADERBOARD_TYPE}
                  onChange={(e) =>
                    setSelectedLeaderboard({
                      ...selectedLeaderboard,
                      LEADERBOARD_TYPE: e.target.value,
                    })
                  }
                >
                  <option value="" disabled>
                    Select a type
                  </option>
                  {boardTypeOptions.map((option, index) => (
                    <option key={index} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block mb-2">
                Reward Name:
                <select
                  className="w-full border px-3 py-2 mt-1 rounded"
                  value={selectedLeaderboard.LEADERBOARD_REWARD_NAME}
                  onChange={(e) =>
                    setSelectedLeaderboard({
                      ...selectedLeaderboard,
                      LEADERBOARD_REWARD_NAME: e.target.value,
                    })
                  }
                >
                  <option value="" disabled>
                    Select a reward
                  </option>
                  {rewardOptions.map((option, index) => (
                    <option key={index} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block mb-2">
                {" "}
                Display Unit:
                <input
                  type="text"
                  className="w-full border px-3 py-2 mt-1 rounded"
                  value={selectedLeaderboard.LEADERBOARD_DISPLAY_UNIT}
                  onChange={(e) =>
                    setSelectedLeaderboard({
                      ...selectedLeaderboard,
                      LEADERBOARD_DISPLAY_UNIT: e.target.value,
                    })
                  }
                />{" "}
              </label>
              <div className="mt-4 flex justify-end space-x-2">
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-300 rounded cursor-pointer"
                  onClick={() => setIsModalOpen(false)}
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

      {/* Add Leaderboard */}
      <h1 className="text-2xl font-bold mb-6 mt-6">Create Leaderboards</h1>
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
              <label className="block font-semibold">Leaderboard Name</label>
              <input
                type="text"
                value={entry.name}
                onChange={(e) => updateEntry(i, "name", e.target.value)}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold">
                Leaderboard Description
              </label>
              <input
                type="text"
                value={entry.description}
                onChange={(e) => updateEntry(i, "description", e.target.value)}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold">Period From</label>
              <input
                type="month"
                value={entry.periodFrom}
                onChange={(e) => updateEntry(i, "periodFrom", e.target.value)}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold">Period To</label>
              <input
                type="month"
                value={entry.periodTo}
                onChange={(e) => updateEntry(i, "periodTo", e.target.value)}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <DropdownSelector
                value={entry.type}
                options={boardTypeOptions}
                onChange={(newValue) => {
                  updateEntry(i, "type", newValue);
                }}
                label={"Leaderboard Type"}
              />

              {!boardTypeOptions.includes(entry.type) && (
                <label className="inline-flex items-center mt-2">
                  <input
                    type="checkbox"
                    checked={entry.useSuggestedType}
                    onChange={(e) =>
                      updateEntry(i, "useSuggestedType", e.target.checked)
                    }
                    className="mr-2"
                  />
                  Use suggested name?
                </label>
              )}
            </div>
            <div>
              <label className="block font-semibold">Reward Name</label>
              <select
                value={entry.rewardName}
                onChange={(e) => updateEntry(i, "rewardName", e.target.value)}
                className="w-full border rounded px-3 py-2"
              >
                <option value="">-- Select Reward --</option>
                {rewardOptions.map((reward, idx) => (
                  <option key={idx} value={reward}>
                    {reward}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold">Display Unit</label>
              <input
                type="text"
                value={entry.displayUnit}
                onChange={(e) => updateEntry(i, "displayUnit", e.target.value)}
                className="w-full border rounded px-3 py-2"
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
