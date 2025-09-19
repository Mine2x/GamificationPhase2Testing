import React from "react";
import { LeaderboardProps } from "./types";
import CustomSpinner from "@/components/customspinner";
import LeaderboardSelector from "./LeaderboardSelector";
import LeaderboardTable from "./LeaderboardTable";

function Leaderboard({
  user,
  loading,
  data, // Record<string, LeaderboardPair>
  leaderboardNames,
  selectedLeaderboard,
  setSelectedLeaderboard,
  selectedTeam,
}: LeaderboardProps) {
  const tabs = ["All", ...leaderboardNames];
  return (
    <>
      {loading ? (
        <CustomSpinner />
      ) : (
        <div className="grid grid-cols-1 place-items-center gap-2 overflow-auto rounded-lg">
          <LeaderboardSelector
            data={data}
            tabs={tabs}
            activeIndex={selectedLeaderboard}
            setActiveIndexAction={setSelectedLeaderboard}
          />

          <LeaderboardTable
            user={user}
            loading={loading}
            data={data}
            leaderboardNames={tabs}
            selectedLeaderboard={selectedLeaderboard}
            selectedTeam={selectedTeam}
          />
        </div>
      )}
    </>
  );
}

export default Leaderboard;
