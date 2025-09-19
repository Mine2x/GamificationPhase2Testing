import React, { useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { LeaderboardNameSelectProps } from "../types";

function LeaderboardNameSelect({
  selectedTeam,
  fromYearMonth,
  toYearMonth,
  allTeamsData,
  leaderboardNameMap,
  selectedLeaderboardName,
  setSelectedLeaderboardName,
}: LeaderboardNameSelectProps) {
  // Find available leaderboards for the selected team and month range
  const availableLeaderboards = useMemo(() => {
    if (!selectedTeam || !fromYearMonth || !toYearMonth) {
      return [];
    }

    const leaderboardsSet = new Set<string>();

    // Get all months in the selected range
    const allMonths = Object.keys(allTeamsData).sort();
    const monthsInRange = allMonths.filter(
      (month) => month >= fromYearMonth && month <= toYearMonth
    );

    // Find leaderboards that have data in this range for the selected team
    monthsInRange.forEach((month) => {
      const teamData = allTeamsData[month]?.[selectedTeam];
      if (teamData) {
        Object.keys(teamData).forEach((leaderboardKey) => {
          // Check if there's actual data (user score > 0 or team average > 0)
          const metric = teamData[leaderboardKey];
          if (metric && (metric.userScore > 0 || metric.teamAverage > 0)) {
            leaderboardsSet.add(leaderboardKey);
          }
        });
      }
    });

    // Convert to array and sort by display name
    return Array.from(leaderboardsSet)
      .map((key) => ({
        key,
        displayName: leaderboardNameMap.get(key) || key,
      }))
      .sort((a, b) => a.displayName.localeCompare(b.displayName));
  }, [
    selectedTeam,
    fromYearMonth,
    toYearMonth,
    allTeamsData,
    leaderboardNameMap,
  ]);

  // Auto-select first leaderboard when available leaderboards change
  React.useEffect(() => {
    if (availableLeaderboards.length > 0) {
      // If current selection is not in available list, select the first one
      const currentIsAvailable = availableLeaderboards.some(
        (lb) => lb.key === selectedLeaderboardName
      );

      if (!currentIsAvailable) {
        setSelectedLeaderboardName(availableLeaderboards[0].key);
      }
    } else {
      // Clear selection if no leaderboards available
      setSelectedLeaderboardName("");
    }
  }, [
    availableLeaderboards,
    selectedLeaderboardName,
    setSelectedLeaderboardName,
  ]);

  if (availableLeaderboards.length === 0) {
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium">Select Metric</Label>
        <div className="text-sm text-muted-foreground p-2 border rounded bg-muted">
          No metrics available for the selected team and month range
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Select Metric</Label>
      <Select
        value={selectedLeaderboardName}
        onValueChange={setSelectedLeaderboardName}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Choose a metric..." />
        </SelectTrigger>
        <SelectContent>
          {availableLeaderboards.map((leaderboard) => (
            <SelectItem key={leaderboard.key} value={leaderboard.key}>
              {leaderboard.displayName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Show count of available metrics */}
      <div className="text-xs text-muted-foreground">
        {availableLeaderboards.length} metric
        {availableLeaderboards.length !== 1 ? "s" : ""} available
      </div>
    </div>
  );
}

export default LeaderboardNameSelect;
