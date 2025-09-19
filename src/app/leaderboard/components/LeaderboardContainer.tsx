"use client";

import React, { useEffect, useMemo, useState } from "react";
import Header from "./Header";
import Metrics from "./Metrics";
import Leaderboard from "./Leaderboard";
import { LeaderboardContainerProps } from "./types";
import { LeaderboardPair } from "@/lib/utils";

function LeaderboardContainer({
  user,
  data,
  months,
  teams,
}: LeaderboardContainerProps) {
  const { latestMonth, secondLatestMonth } = useMemo(() => {
    // Return empty string as a fallback if months is empty
    if (months.length === 0) {
      return { latestMonth: "", secondLatestMonth: "" };
    }

    if (months.length === 1) {
      return { latestMonth: months[0], secondLatestMonth: months[0] };
    }

    return {
      latestMonth: months[months.length - 1],
      secondLatestMonth: months[months.length - 2],
    };
  }, [months]);

  // activeTab represents month
  const [fromActiveTab, setFromActiveTab] = useState(latestMonth);
  const [toActiveTab, setToActiveTab] = useState(latestMonth);

  // selectedLeaderboard is the index of the leaderboard metric, representing categories
  const [selectedLeaderboard, setSelectedLeaderboard] = useState(0);

  // setSelectedTeam follows similar logic to selectedLeaderboard, but for teams
  const headerTeams = ["All", ...teams];
  const [selectedTeam, setSelectedTeam] = useState("All");

  // assert order of leaderboardNames
  const monthBuckets = data[fromActiveTab] ?? {};
  const monthlyLeaderboardNames = Object.keys(monthBuckets).sort();

  useEffect(() => {
    setSelectedLeaderboard(0);
  }, [fromActiveTab]);

  // filter by activeTab and selectedTeam
  // filter and trim each category’s entries by team (or keep “All”)
  const filteredData = useMemo(() => {
    const out: Record<string, LeaderboardPair> = {};
    Object.entries(monthBuckets).forEach(([category, pair]) => {
      const kept =
        selectedTeam === "All"
          ? pair.entries
          : pair.entries.filter((e) => e.team === selectedTeam);

      if (kept.length > 0) {
        out[category] = { displayName: pair.displayName, entries: kept };
      }
    });
    return out;
  }, [monthBuckets, selectedTeam]);

  return (
    <div className="mx-auto">
      <Header
        userName={user?.name}
        months={months}
        teams={headerTeams}
        activeTab={fromActiveTab}
        setActiveTabAction={setFromActiveTab}
        selectedTeam={selectedTeam}
        setSelectedTeamAction={setSelectedTeam}
      />

      <Metrics
        user={user}
        selectedTeam={selectedTeam}
        months={months}
        activeTab={fromActiveTab}
        loading={false}
        data={data}
        leaderboardNames={monthlyLeaderboardNames}
      />

      {Object.entries(data).length > 0 ? (
        <Leaderboard
          loading={false}
          user={user}
          data={filteredData}
          leaderboardNames={monthlyLeaderboardNames}
          selectedTeam={selectedTeam}
          selectedLeaderboard={selectedLeaderboard}
          setSelectedLeaderboard={setSelectedLeaderboard}
        />
      ) : (
        <div className="flex text-white font-bold justify-center">
          No data available!
        </div>
      )}
    </div>
  );
}

export default LeaderboardContainer;
