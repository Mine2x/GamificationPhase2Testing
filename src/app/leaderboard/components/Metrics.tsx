import { MetricsProps } from "./types";
import CustomSpinner from "@/components/customspinner";
import MetricCard from "./MetricCard";
import { LeaderboardPair } from "@/lib/utils";

type MetricDataType = {
  type: string;
  displayName: string;
  value: number | null;
  teamValue: string | null;
  displayValue: string;
  growth: number | null;
  rank: number | null;
};

export default function Metrics({
  user,
  months,
  activeTab, // month string, e.g. 202506
  loading,
  data, // Record<string, LeaderboardPair>
  selectedTeam,
}: MetricsProps) {
  // Early exit
  if (loading) return <CustomSpinner />;

  // Find index of the current activeTab month
  const idx = months.indexOf(activeTab);
  const prevMonth = idx > 0 ? months[idx - 1] : null;

  // Grab the category -> entries for current month
  // E.g. No. of Shipment (EXP) -> [{ user, avatar, count, rank, team }, ...]
  const currentBuckets = data[activeTab] || {};

  // Build metrics array
  const metrics: MetricDataType[] = Object.entries(currentBuckets)
    .map(([type, pair]: [string, LeaderboardPair]) => {
      // find all this user's entries in current month
      const currEntries = pair.entries.filter((e) => e.userId === user?.id);

      // show average score
      const currCount =
        currEntries.length > 0
          ? currEntries.reduce((sum, e) => sum + (e.count ?? 0), 0) /
            currEntries.length
          : null;

      // Show highest rank in any team
      const currRank =
        currEntries.length > 0
          ? currEntries.sort((a, b) => a.rank - b.rank)[0].rank
          : null;

      // Show average as string
      const currUnit =
        pair.entries.length > 0
          ? pair.entries[0]
            ? pair.entries[0].displayUnit
            : ""
          : "";

      const currDisplay =
        currEntries.length > 0
          ? `${Math.floor(currCount ?? 0)}${currUnit}`
          : "";

      // find all user entries in prev month, same category
      let prevCount: number | null = null;
      if (prevMonth && data[prevMonth]?.[type]) {
        const prevEntries = data[prevMonth][type].entries.filter(
          (e) => e.userId === user?.id
        );
        prevCount =
          prevEntries.length > 0
            ? prevEntries.reduce((sum, e) => sum + (e.count ?? 0), 0) /
              prevEntries.length
            : null;
      }

      // compute growth only if both exist and prevCount > 0
      let growth: number | null = null;
      if (currCount != null && prevCount != null && prevCount !== 0) {
        growth = ((currCount - prevCount) / prevCount) * 100;
      }

      // count team average
      const teamEntries = pair.entries.filter(
        (e) => e.team === selectedTeam || selectedTeam === "All"
      );

      const teamCount =
        teamEntries.length > 0
          ? teamEntries.reduce((sum, e) => sum + (e.count ?? 0), 0) /
            teamEntries.length
          : null;
      const teamDisplay =
        teamCount != null ? `${Math.floor(teamCount)}${currUnit}` : "";

      return {
        type: type,
        displayName: pair.displayName,
        value: currCount,
        teamValue: teamDisplay,
        displayValue: currDisplay,
        growth,
        rank: currRank,
      };
    })
    .sort((a, b) => {
      return a.type.localeCompare(b.type);
    });

  return (
    <div
      className="
        max-w-6xl mx-auto
        grid grid-cols-2 lg:grid-cols-4 gap-4 px-4 lg:px-6 mb-8
      "
    >
      {metrics.map((m, idx) => (
        <MetricCard
          key={idx}
          title={m.displayName}
          value={m.value}
          teamValue={m.teamValue}
          displayValue={m.displayValue}
          growth={m.growth}
          rank={m.rank}
          selectedTeam={selectedTeam}
        />
      ))}
    </div>
  );
}
