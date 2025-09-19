"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type RawTeamData = {
  USER_NAME: string;
  USER_TEAM_NAME: string;
  USER_TEAM_USER_NAME: string;
  LAST_MODIFIED_DATE: string;
};

type User = {
  USER_NAME: string;
  USER_SHORT_DESCRIPTION: string;
  USER_ROLE: string;
};

export default function AddTeamPage({ email }: { email: string }) {
  const [rawTeams, setRawTeams] = useState<RawTeamData[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [admins, setAdmins] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [teamError, setTeamError] = useState<string | null>(null);
  const [userError, setUserError] = useState<string | null>(null);

  //processed data
  const [teams, setTeams] = useState<
    {
      name: string;
      members: number;
    }[]
  >([]);
  //key -> team name, value -> array of usernames (emails)
  const [teamUsersMap, setTeamUsersMap] = useState<Record<string, string[]>>(
    {}
  );
  const [teamAdminsMap, setTeamAdminsMap] = useState<Record<string, string[]>>(
    {}
  );
  //users that can be selected (left column)
  const [availableUsers, setAvailableUsers] = useState<string[]>([]);

  //for filtering and searching
  const [searchTerm, setSearchTerm] = useState("");
  const [mode, setMode] = useState("add"); // 'add', 'remove', 'add users', 'remove users'

  //for toggling between existing and new
  const [teamMode, setTeamMode] = useState<"existing" | "new">("existing");
  const [selectedTeam, setSelectedTeam] = useState("");
  const [newTeamName, setNewTeamName] = useState("");

  //current selected users (right column)
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [renamedUsers, setRenamedUsers] = useState<Record<string, string>>({});

  //data
  const fetchTeams = async () => {
    setLoading(true);
    setTeamError(null);
    try {
      const res = await fetch("/api/snowflake/addteam?type=getteam");
      const json = await res.json();
      const parsedData = JSON.parse(json.data);
      const data = parsedData.Result_Data || [];

      setRawTeams(data);
    } catch (err) {
      setTeamError("Failed to fetch teams.");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setUserError(null);
    try {
      const res = await fetch("/api/snowflake/addteam?type=getuser");
      const json = await res.json();
      const parsedData = JSON.parse(json.data);
      const data = parsedData.Result_Data || [];
      setUsers(data);
      setAdmins(
        data.filter(
          (user: User) =>
            user.USER_ROLE === "02_LOCALADMIN" ||
            user.USER_ROLE === "03_SYSTEM_ADMIN"
        )
      );
    } catch (err) {
      setUserError("Failed to fetch users.");
    }
  };

  useEffect(() => {
    fetchTeams();
    fetchUsers();
  }, []);

  const processData = async () => {
    const teamInfo: Record<string, Set<string>> = {};
    const teamMap: Record<string, string[]> = {};
    const adminMap: Record<string, string[]> = {};

    rawTeams.forEach(({ USER_NAME, USER_TEAM_NAME }) => {
      //for teamInfo: include everyone
      if (!teamInfo[USER_TEAM_NAME]) {
        teamInfo[USER_TEAM_NAME] = new Set();
      }
      teamInfo[USER_TEAM_NAME].add(USER_NAME);

      //for adminMap: include only if user is in the filtered admin list
      if (admins.map((user) => user.USER_NAME).includes(USER_NAME)) {
        if (!adminMap[USER_TEAM_NAME]) {
          adminMap[USER_TEAM_NAME] = [];
        }
        if (!adminMap[USER_TEAM_NAME].includes(USER_NAME)) {
          adminMap[USER_TEAM_NAME].push(USER_NAME);
        }
      }
      //for ALL users
      for (const [team, members] of Object.entries(teamInfo)) {
        teamMap[team] = Array.from(members);
      }
    });

    setTeams(
      Object.entries(teamInfo).map(([name, members]) => ({
        name,
        members: members.size,
      }))
    );
    setTeamUsersMap(teamMap);
    setTeamAdminsMap(adminMap);
    setAvailableUsers(users.map((user) => user.USER_NAME));
  };

  useEffect(() => {
    //wait until both rawTeams and users are set
    if (rawTeams.length > 0 && users.length > 0) {
      processData();
    }
  }, [rawTeams, users]);

  const filteredUsers = useMemo(() => {
    //making a new team for ADMINs, show all admins
    if (mode === "add" && teamMode === "new") {
      return admins
        .map((user) => user.USER_NAME)
        .filter((user) => availableUsers.includes(user))
        .filter((user) => user.toLowerCase().includes(searchTerm.toLowerCase()))
        .sort((a, b) => a.localeCompare(b));
    }

    if (!selectedTeam) return [];

    let baseList: string[] = [];

    //if admin mode
    if (mode === "add" || mode === "remove") {
      //available team admins
      const teamAdmins = (teamAdminsMap[selectedTeam] || []).filter((user) =>
        availableUsers.includes(user)
      );

      //if add then show those not in team, if remove then show those in team
      baseList =
        mode === "add"
          ? availableUsers
              .filter((user) =>
                admins.map((user) => user.USER_NAME).includes(user)
              )
              .filter((user) => !teamAdmins.includes(user))
          : teamAdmins;
    } //if user mode
    else {
      //available team users
      const teamUsers = (teamUsersMap[selectedTeam] || []).filter((user) =>
        availableUsers.includes(user)
      );

      baseList =
        mode === "add users"
          ? availableUsers
              .filter(
                (user) => !admins.map((admin) => admin.USER_NAME).includes(user)
              )
              .filter((user) => !teamUsers.includes(user))
          : teamUsers.filter(
              (user) => !admins.map((admin) => admin.USER_NAME).includes(user)
            );
    }

    return baseList
      .filter((user) => user.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => a.localeCompare(b));
  }, [
    admins,
    availableUsers,
    teamUsersMap,
    teamAdminsMap,
    selectedTeam,
    mode,
    teamMode,
    searchTerm,
  ]);

  const handleAddToSelected = (user: string) => {
    if (!selectedUsers.includes(user)) {
      setSelectedUsers((prev) => [...prev, user]);
      setAvailableUsers((prev) => prev.filter((u) => u !== user));
    }
  };

  const handleRemoveFromSelected = (user: string) => {
    setSelectedUsers((prev) => prev.filter((u) => u !== user));
    setAvailableUsers((prev) => [...prev, user]);
  };

  const handleAddTeam = async () => {
    const teamNameToUse =
      teamMode === "new" ? newTeamName.trim() : selectedTeam;
    if (teamNameToUse === "" || selectedUsers.length === 0) return;

    const sqlData = selectedUsers.map((user) => {
      const renamedName = renamedUsers[user]?.trim();
      return {
        User_Name: user,
        User_Team_Name: teamNameToUse,
        User_Team_User_Name: renamedName ? renamedName : user,
        Last_Modified_By: email,
        Is_New_Name: teamMode === "new" ? "true" : "false",
      };
    });
    try {
      const res = await fetch("/api/snowflake/addteam?type=addteam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ SqlData: sqlData }),
      });

      const response = await res.json();
      const result = JSON.parse(response.data);

      if (result.Success) {
        setNewTeamName("");
        setSelectedTeam("");
        setSelectedUsers([]);
        setAvailableUsers(users.map((user) => user.USER_NAME));
        await fetchTeams();
        toast.success("User successfully added!");
      } else {
        toast.error(
          "Failed to add to team: " + (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      console.error("Error adding to team:", error);
    }
  };

  const handleRenameChange = (user: string, newName: string) => {
    setRenamedUsers((prev) => ({
      ...prev,
      [user]: newName,
    }));
  };

  const handleRemoveFromTeam = async () => {
    const teamNameToUse =
      teamMode === "new" ? newTeamName.trim() : selectedTeam;
    if (teamNameToUse === "" || selectedUsers.length === 0) return;

    const sqlData = selectedUsers.map((user) => {
      return {
        User_Name: user,
        User_Team_Name: teamNameToUse,
      };
    });
    try {
      const res = await fetch("/api/snowflake/addteam?type=removeadmin", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ SqlData: sqlData }),
      });

      const response = await res.json();
      const result = JSON.parse(response.data);

      if (result.Success) {
        setNewTeamName("");
        setSelectedTeam("");
        setSelectedUsers([]);
        setAvailableUsers(users.map((user) => user.USER_NAME));
        await fetchTeams();
        toast.success("User successfully removed");
      } else {
        toast.error(
          "Failed to remove from team: " +
            (result.Error_Message?.join(", ") || "")
        );
      }
    } catch (error) {
      console.error("Error removing team:", error);
    }
  };

  return (
    //Summary
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-Center mb-4">Manage Teams</h1>
      <h2 className="text-xl font-semibold mb-2">Current Teams</h2>
      {loading && (
        <div className="flex justify-center items-center py-10">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-3 text-blue-500 font-medium">Loading...</span>
        </div>
      )}

      {userError && (
        <div className="text-center text-red-500 font-medium py-4">
          {userError}
        </div>
      )}

      {teamError && (
        <div className="text-center text-red-500 font-medium py-4">
          {teamError}
        </div>
      )}

      {!loading && (
        <ul className="space-y-2">
          {teams.map((team, index) => (
            <li
              key={index}
              className="flex justify-between bg-gray-100 p-3 rounded"
            >
              <span>{team.name}</span>
              <span>
                {team.members} member{team.members !== 1 ? "s" : ""}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h2 className="text-xl font-semibold mb-3 mt-4">Manage Users</h2>
      {/*Mode Selection*/}
      <div className="flex gap-4 mb-4">
        <select
          value={mode}
          onChange={(e) => {
            setMode(e.target.value);
            setSelectedUsers([]);
          }}
          className="border p-2 rounded w-48 h-10"
        >
          <option value="add">Add Admins</option>
          <option value="remove">Remove Admins</option>
          <option value="add users">Add Users</option>
          <option value="remove users">Remove Users</option>
        </select>

        {/*Team Selection*/}
        {!loading && mode === "add" && (
          <div className="flex items-center gap-6 mb-3">
            <div className="flex items-center gap-4">
              <label>
                <input
                  type="radio"
                  value="existing"
                  checked={teamMode === "existing"}
                  onChange={() => {
                    setTeamMode("existing");
                    setSelectedTeam("");
                    setSelectedUsers([]);
                  }}
                />{" "}
                Existing Team
              </label>
              <label>
                <input
                  type="radio"
                  value="new"
                  checked={teamMode === "new"}
                  onChange={() => {
                    setTeamMode("new");
                    setSelectedTeam("");
                    setSelectedUsers([]);
                  }}
                />{" "}
                New Team
              </label>
            </div>

            {teamMode === "existing" && (
              <select
                value={selectedTeam}
                onChange={(e) => {
                  setAvailableUsers((prev) => [...prev, ...selectedUsers]);
                  setSelectedTeam(e.target.value);
                  setSelectedUsers([]);
                }}
                className="border p-2"
              >
                <option value="">-- Select Team --</option>
                {teams.map((team) => (
                  <option key={team.name} value={team.name}>
                    {team.name}
                  </option>
                ))}
              </select>
            )}

            {teamMode === "new" && (
              <>
                <input
                  type="text"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="Enter new team name"
                  className="border p-2"
                />

                {newTeamName &&
                  teams.some(
                    (team) =>
                      team.name.toLowerCase() === newTeamName.toLowerCase()
                  ) && (
                    <p className="text-red-500 text-sm mt-1">
                      Team name already exists.
                    </p>
                  )}
              </>
            )}
          </div>
        )}

        {!loading && mode === "add users" && (
          <select
            value={selectedTeam}
            onChange={(e) => {
              setAvailableUsers((prev) => [...prev, ...selectedUsers]);
              setSelectedTeam(e.target.value);
              setSelectedUsers([]);
            }}
            className="border p-2 rounded w-48 h-10 mb-3"
          >
            <option value="">-- Select Team --</option>
            {teams.map((team) => (
              <option key={team.name} value={team.name}>
                {team.name}
              </option>
            ))}
          </select>
        )}

        {!loading && (mode === "remove" || mode === "remove users") && (
          <select
            value={selectedTeam}
            onChange={(e) => {
              setAvailableUsers((prev) => [...prev, ...selectedUsers]);
              setSelectedTeam(e.target.value);
              setSelectedUsers([]);
            }}
            className="border p-2 rounded w-48 h-10 mb-3"
          >
            <option value="">-- Select Team --</option>
            {teams.map((team) => (
              <option key={team.name} value={team.name}>
                {team.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex gap-6">
        {/* Available Admins */}
        <div className="w-1/2 border p-4 rounded bg-gray-50">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold">Available Admins</h3>
            {filteredUsers.length != 0 && (
              <button
                onClick={() => {
                  const newSelections = filteredUsers.filter(
                    (user) => !selectedUsers.includes(user)
                  );
                  setSelectedUsers((prev) => [...prev, ...newSelections]);
                  setAvailableUsers((prev) =>
                    prev.filter((user) => !newSelections.includes(user))
                  );
                }}
                className="text-sm text-blue-600 hover:underline hover:cursor-pointer"
              >
                Select All
              </button>
            )}
          </div>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search users..."
            className="border p-2 rounded w-full mb-4"
          />

          <div className="space-y-2">
            {filteredUsers.map((user) => (
              <div
                key={user}
                className="flex justify-between p-2 bg-white border rounded hover:bg-gray-100"
              >
                <span>
                  {users.find((u) => u.USER_NAME === user)
                    ? `${
                        users.find((u) => u.USER_NAME === user)
                          ?.USER_SHORT_DESCRIPTION
                      } - ${users.find((u) => u.USER_NAME === user)?.USER_NAME}`
                    : user}
                </span>
                <button
                  onClick={() => handleAddToSelected(user)}
                  className="text-blue-600 text-sm hover:underline hover:cursor-pointer"
                >
                  Select
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Admins */}
        <div className="w-1/2 border p-4 rounded bg-gray-50">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold mb-2">Selected Admins</h3>
            {selectedUsers.length > 0 && (
              <button
                onClick={() => {
                  setAvailableUsers((prev) => [...prev, ...selectedUsers]);
                  setSelectedUsers([]);
                }}
                className="mb-2 text-sm text-red-600 hover:underline hover:cursor-pointer"
              >
                Remove All
              </button>
            )}
          </div>

          <div className="min-h-[150px] border-2 border-dashed border-gray-400 p-4 rounded mb-4 bg-white">
            {selectedUsers.length === 0 ? (
              <p className="text-gray-500">No admins selected</p>
            ) : (
              selectedUsers.map((user) => (
                <div key={user} className="p-2 border rounded mb-2 bg-gray-100">
                  <div className="flex justify-between items-center">
                    <span>
                      {users.find((u) => u.USER_NAME === user)
                        ?.USER_SHORT_DESCRIPTION || user}
                    </span>
                    <button
                      onClick={() => handleRemoveFromSelected(user)}
                      className="text-red-500 hover:underline text-sm hover:cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                  {mode === "add" && (
                    <input
                      type="text"
                      placeholder="Enter new username"
                      value={renamedUsers[user] || ""}
                      onChange={(e) => handleRenameChange(user, e.target.value)}
                      className="border rounded px-2 py-1 text-sm w-full"
                    />
                  )}
                </div>
              ))
            )}
          </div>

          <button
            onClick={mode === "add" ? handleAddTeam : handleRemoveFromTeam}
            className={`px-4 py-2 rounded w-full ${
              (mode === "add" && teamMode === "existing" && !selectedTeam) ||
              (mode === "add" && teamMode === "new" && !newTeamName) ||
              (mode === "add" &&
                teamMode === "new" &&
                teams.some(
                  (team) =>
                    team.name.toLowerCase() === newTeamName.toLowerCase()
                )) ||
              (mode === "remove" && !selectedTeam) ||
              selectedUsers.length === 0
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
            }`}
            disabled={
              (mode === "add" && teamMode === "existing" && !selectedTeam) ||
              (mode === "add" && teamMode === "new" && !newTeamName) ||
              (mode === "add" &&
                teamMode === "new" &&
                teams.some(
                  (team) =>
                    team.name.toLowerCase() === newTeamName.toLowerCase()
                )) ||
              (mode === "remove" && !selectedTeam) ||
              selectedUsers.length === 0
            }
          >
            {mode === "add" ? "Add to Team" : "Remove from Team"}
          </button>
        </div>
      </div>
    </div>
  );
}
