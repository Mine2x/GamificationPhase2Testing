import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import React, { useMemo, useState } from "react";
import { ChartDataPoint, UserPerformanceDialogProps } from "../types";
import { VisuallyHidden } from "radix-ui";
import TeamDropdownSelect from "./TeamDropdownSelect";
import MonthRangeSelect from "./MonthRangeSelect";
import LeaderboardNameSelect from "./LeaderboardNameSelect";
import PerformanceChart from "./PerformanceChart";

function UserPerformanceDialog({
  selectedUser,
  userMetrics,
  isOpen,
  setCloseAction,
}: UserPerformanceDialogProps) {
  if (!selectedUser || !userMetrics) {
    return null;
  }

  const [selectedTeam, setSelectedTeam] = useState<string>(
    Array.from(userMetrics.userTeamMonths.keys()).sort()[0]
  );

  const [fromYearMonth, setFromYearMonth] = useState<string>("");
  const [toYearMonth, setToYearMonth] = useState<string>("");

  const [selectedLeaderboardName, setSelectedLeaderboardName] =
    useState<string>("");

  const filteredData: ChartDataPoint[] = useMemo(() => {
    if (
      !userMetrics ||
      !selectedTeam ||
      !fromYearMonth ||
      !toYearMonth ||
      !selectedLeaderboardName
    ) {
      return [];
    }

    // Get all months in the selected range
    const allMonths = Object.keys(userMetrics.allTeamsData).sort();
    const monthsInRange = allMonths.filter(
      (month) => month >= fromYearMonth && month <= toYearMonth
    );

    // Transform data for the chart
    return monthsInRange
      .map((month) => {
        const teamData = userMetrics.allTeamsData[month]?.[selectedTeam];
        const leaderboardData = teamData?.[selectedLeaderboardName];

        if (!leaderboardData) {
          return null;
        }

        // Format month for display (e.g., "202404" -> "Apr 2024")
        const year = month.substring(0, 4);
        const monthNum = month.substring(4, 6);
        const monthNames = [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ];
        const formattedMonth = `${monthNames[parseInt(monthNum) - 1]} ${year}`;

        return {
          month: formattedMonth,
          shortMonth: month, // Keep original for sorting/comparison
          userScore: leaderboardData.userScore,
          teamAverage: leaderboardData.teamAverage,
          displayUnit: leaderboardData.displayunit, // Note: displayUnit vs displayunit
          leaderboardDisplayName: leaderboardData.leaderboardDisplayName,
        };
      })
      .filter((item): item is ChartDataPoint => item !== null) // Type-safe filter
      .sort((a, b) => a.shortMonth.localeCompare(b.shortMonth)); // Sort by original month
  }, [
    selectedLeaderboardName,
    userMetrics,
    selectedTeam,
    fromYearMonth,
    toYearMonth,
  ]);

  return (
    <Dialog open={isOpen} onOpenChange={setCloseAction}>
      <DialogContent className="!min-w-fit !max-w-9xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-center gap-2">
              <img
                src={selectedUser.avatarUrl}
                alt={`${selectedUser.userName}`}
                className="h-8 w-8 rounded-full object-cover shadow-lg"
              />
              {selectedUser.userName}
            </div>
            <VisuallyHidden.Root asChild>
              <DialogDescription>
                View performance for {selectedUser.userName}
              </DialogDescription>
            </VisuallyHidden.Root>
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-8">
          {/* Select Settings */}
          <div className="flex flex-col w-52 gap-8">
            {/* Team Dropdown Select */}
            <TeamDropdownSelect
              teams={Array.from(userMetrics.userTeamMonths.keys()).sort()}
              selectedTeam={selectedTeam}
              setSelectedTeam={setSelectedTeam}
            />

            {/* Month range Select (based on userMetrics.userTeamMonths) */}
            <MonthRangeSelect
              userTeamMonths={userMetrics.userTeamMonths}
              selectedTeam={selectedTeam}
              fromYearMonth={fromYearMonth}
              toYearMonth={toYearMonth}
              setFromYearMonth={setFromYearMonth}
              setToYearMonth={setToYearMonth}
            />

            {/* Leaderboard Name Select (based on userMetrics.userTeamMonths) */}
            <LeaderboardNameSelect
              selectedTeam={selectedTeam}
              fromYearMonth={fromYearMonth}
              toYearMonth={toYearMonth}
              leaderboardNameMap={userMetrics.leaderboardNameMap}
              allTeamsData={userMetrics.allTeamsData}
              selectedLeaderboardName={selectedLeaderboardName}
              setSelectedLeaderboardName={setSelectedLeaderboardName}
            />
          </div>

          {/* Performance Chart */}
          {selectedLeaderboardName &&
            fromYearMonth &&
            toYearMonth &&
            selectedTeam && (
              <PerformanceChart
                title={
                  userMetrics.leaderboardNameMap.get(selectedLeaderboardName) ||
                  ""
                }
                selectedTeam={selectedTeam}
                selectedUser={selectedUser}
                data={filteredData ? filteredData : []}
              />
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default UserPerformanceDialog;
