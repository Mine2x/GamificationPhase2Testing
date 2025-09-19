"use client";

import React, { useMemo, useState } from "react";
import { PerformanceMetric, SelectedUser, UsersTableProps } from "../types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Entry } from "@/lib/utils";
import { useAvatars } from "@/hooks/useAvatars";
import UserPerformanceDialog from "./UserPerformanceDialog";

function UsersTable({ data, searchTerm }: UsersTableProps) {
  const { data: avatars = [] } = useAvatars();

  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);
  const [isUserPerformanceDialogOpen, setIsUserPerformanceDialogOpen] =
    useState<boolean>(false);

  //   Parse data to get all unique users
  const uniqueUsers: { userId: string; entry: Entry }[] = useMemo(() => {
    if (!data) return [];

    const usersMap = new Map<string, Entry>(); // userId -> userName

    Object.values(data).forEach((categories) => {
      Object.values(categories).forEach((category) => {
        category.entries.forEach((entry) => {
          usersMap.set(entry.userId, entry);
        });
      });
    });

    return Array.from(usersMap.entries())
      .map(([userId, entry]) => ({
        userId,
        entry,
      }))
      .sort((a, b) => a.entry.user.localeCompare(b.entry.user));
  }, [data]);

  // Memoize user-specific calculations
  const userMetrics: {
    allTeamsData: Record<
      string, // Year month
      Record<
        string, // Team name
        Record<
          string, // LeaderboardCategory
          PerformanceMetric
        >
      >
    >;
    leaderboardNameMap: Map<string, string>;
    userTeamMonths: Map<string, Set<string>>;
  } = useMemo(() => {
    if (!data || !selectedUser) {
      return {
        allTeamsData: {},
        leaderboardNameMap: new Map(),
        userTeamMonths: new Map(),
      };
    }

    // Create a map of leaderboard name to leaderboard display name
    let leaderboardNameMap: Map<string, string> = new Map();

    // Create a map to hold all months that each TEAM has appeared in
    let userTeamMonths: Map<string, Set<string>> = new Map();

    // First pass: Find all teams the user has ever been in and all categories
    const userTeams = new Set<string>();
    const allCategories = new Set<string>();
    const allMonths = new Set<string>();

    Object.entries(data).forEach(([month, categories]) => {
      allMonths.add(month);
      Object.entries(categories).forEach(([categoryKey, category]) => {
        allCategories.add(categoryKey);
        leaderboardNameMap.set(categoryKey, category.displayName);

        // Find user entries and track teams
        category.entries.forEach((entry) => {
          if (entry.userId === selectedUser.userId) {
            userTeams.add(entry.team);

            // Track which months each team appears in (not just for this user)
            if (!userTeamMonths.has(entry.team)) {
              userTeamMonths.set(entry.team, new Set());
            }
          }
        });
      });
    });

    // Second pass: Track all months where each team appears (regardless of user)
    Object.entries(data).forEach(([month, categories]) => {
      Object.entries(categories).forEach(([categoryKey, category]) => {
        category.entries.forEach((entry) => {
          if (userTeams.has(entry.team)) {
            if (!userTeamMonths.has(entry.team)) {
              userTeamMonths.set(entry.team, new Set());
            }
            userTeamMonths.get(entry.team)!.add(month);
          }
        });
      });
    });

    // Build the complete data structure
    const allTeamsData: Record<
      string, // month (e.g., "202404")
      Record<
        string, // team (e.g., "HELLMANN_MDLZ")
        Record<string, PerformanceMetric> // leaderboard category
      >
    > = {};

    // Initialize structure for all months and teams
    Array.from(allMonths).forEach((month) => {
      allTeamsData[month] = {};
      Array.from(userTeams).forEach((team) => {
        allTeamsData[month][team] = {};

        Array.from(allCategories).forEach((categoryKey) => {
          // Default values
          allTeamsData[month][team][categoryKey] = {
            userScore: 0,
            teamAverage: 0,
            displayunit: "",
            leaderboardDisplayName:
              leaderboardNameMap.get(categoryKey) || categoryKey,
          };
        });
      });
    });

    // Fill in actual data where it exists
    Object.entries(data).forEach(([month, categories]) => {
      Object.entries(categories).forEach(([categoryKey, category]) => {
        Array.from(userTeams).forEach((team) => {
          // Find user entry for this team in this category
          const userEntry = category.entries.find(
            (entry) =>
              entry.userId === selectedUser.userId && entry.team === team
          );

          // Calculate team average for this specific team
          const teamEntries = category.entries.filter(
            (entry) => entry.team === team
          );
          const teamAverage =
            teamEntries.length > 0
              ? teamEntries.reduce((sum, entry) => sum + entry.count, 0) /
                teamEntries.length
              : 0;

          // Update the data
          allTeamsData[month][team][categoryKey] = {
            userScore: userEntry?.count || 0,
            teamAverage: Math.round(teamAverage),
            displayunit: userEntry?.displayUnit || "",
            leaderboardDisplayName: category.displayName,
          };
        });
      });
    });

    return { allTeamsData, leaderboardNameMap, userTeamMonths };
  }, [data, selectedUser]);

  const filteredUsers = useMemo(() => {
    if (!searchTerm) return uniqueUsers;
    const lowerSearchTerm = searchTerm.toLowerCase();
    return uniqueUsers.filter((u) =>
      u.entry.user.toLowerCase().includes(lowerSearchTerm)
    );
  }, [uniqueUsers, searchTerm]);

  const reset = () => {
    setIsUserPerformanceDialogOpen(false);
    setSelectedUser(null);
  };

  const handleSelectUser = (
    userId: string,
    userName: string,
    avatarUrl: string
  ) => {
    setSelectedUser({ userId, userName, avatarUrl });
    setIsUserPerformanceDialogOpen(true);
  };

  const handleCloseDialog = () => {
    reset();
  };

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredUsers.map((u) => {
            const avatarUrl =
              avatars.find(
                (a) =>
                  a.filename.toLowerCase() === u.entry.avatar?.toLowerCase()
              )?.url || "/api/assets/Avatar_00.PNG?dir=avatars";
            return (
              <TableRow key={u.userId}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <img
                      src={avatarUrl}
                      alt={`${u.entry.user}`}
                      className="h-8 w-8 rounded-full object-cover shadow-lg"
                    />
                    {u.entry.user}
                  </div>
                </TableCell>
                <TableCell>
                  <Button
                    className="hover:cursor-pointer"
                    onClick={() =>
                      handleSelectUser(u.userId, u.entry.user, avatarUrl)
                    }
                  >
                    View
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <UserPerformanceDialog
        selectedUser={selectedUser}
        userMetrics={userMetrics}
        isOpen={isUserPerformanceDialogOpen}
        setCloseAction={handleCloseDialog}
      />
    </>
  );
}

export default UsersTable;
