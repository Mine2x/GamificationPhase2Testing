import React from "react";
import CustomSpinner from "@/components/customspinner";
import { LeaderboardTableProps } from "./types";
import { Entry } from "@/lib/utils";
import { useConstants } from "@/app/providers/ConstantsContext";
import { useAvatars } from "@/hooks/useAvatars";

export default function LeaderboardTable({
  user,
  loading,
  data,
  leaderboardNames,
  selectedLeaderboard,
  selectedTeam,
}: LeaderboardTableProps) {
  if (loading) return <CustomSpinner />;

  const constants = useConstants();
  const { data: avatars = [] } = useAvatars();
  const isUser = user?.role === constants.ROLE_MAP_USER.value;

  const renderSingleTable = (idx: number) => {
    const leaderboardName = leaderboardNames[idx];
    const rows: Entry[] = data[leaderboardName]?.entries ?? [];
    const rowsToRender = isUser ? rows.slice(0, 10) : rows;

    return (
      <div className="w-full bg-white/10 backdrop-blur-sm rounded-lg border border-white/20 overflow-hidden shadow-lg">
        {/* Table Header with Metric Name */}
        <div className="bg-gradient-to-r from-purple-900 to-purple-800 px-4 py-3">
          <h3 className="text-white font-semibold text-center text-sm leading-tight">
            {data[leaderboardName]?.displayName || leaderboardName}
          </h3>
        </div>
        <table
          key={idx}
          className="w-full table-fixed border-collapse font-sans overflow-auto rounded-lg"
        >
          <thead>
            <tr className="bg-purple-800/80">
              <th className="w-20 px-2 py-3 text-xs font-semibold uppercase text-gray-200 text-center border-b border-purple-600/30">
                Rank
              </th>
              <th className="px-2 py-3 text-xs font-semibold uppercase text-gray-200 text-left border-b border-purple-600/30">
                Player
              </th>
              <th className="w-20 px-2 py-3 text-xs font-semibold uppercase text-gray-200 text-center border-b border-purple-600/30">
                Score
              </th>
            </tr>
          </thead>
          <tbody>
            {rowsToRender.map((row, rowIdx) => {
              if (!row.user) return null;
              const isCurrentUser = row.userId === user?.id;

              // Top-3 highlight
              const bgClass =
                rowIdx === 0
                  ? "bg-[var(--leaderboard-first-place-bg)]"
                  : rowIdx === 1
                    ? "bg-[var(--leaderboard-second-place-bg)]"
                    : rowIdx === 2
                      ? "bg-[var(--leaderboard-third-place-bg)]"
                      : "bg-[var(--background)]";

              // Medal for top-3
              const medalIcon =
                rowIdx === 0 ? (
                  <img
                    src="/leaderboard/goldMedal.png"
                    alt="Gold Medal"
                    className="w-5 rounded-full"
                  />
                ) : rowIdx === 1 ? (
                  <img
                    src="/leaderboard/silverMedal.png"
                    alt="Silver Medal"
                    className="w-5 rounded-full"
                  />
                ) : rowIdx === 2 ? (
                  <img
                    src="/leaderboard/bronzeMedal.png"
                    alt="Bronze Medal"
                    className="w-5 rounded-full"
                  />
                ) : null;

              const avatarUrl =
                avatars.find(
                  (a) =>
                    a.filename.toLowerCase() === row.avatar?.toLowerCase()
                )?.url || "/api/assets/Avatar_00.PNG?dir=avatars";

              if (isCurrentUser) {
                return (
                  <tr key={rowIdx} className={bgClass}>
                    <td colSpan={3} className="p-0">
                      <div className="relative p-[2px] overflow-hidden">
                        <div className="relative rounded-lg">
                          <div
                            className="absolute top-1/2 left-1/2 w-[200%] h-[10000%] animate-spin-slow"
                            style={{
                              background:
                                "conic-gradient(var(--flamingo-queen-1) 0deg, var(--flamingo-queen-2) 60deg, var(--flamingo-queen-3) 120deg, var(--flamingo-queen-4) 180deg, transparent 240deg)",
                            }}
                          />
                          <div className={`relative ${bgClass}`}>
                            <table className="w-full table-fixed">
                              <tbody>
                                <tr>
                                  <td className="w-20 px-1 py-4 text-center font-semibold text-md lg:text-xl">
                                    <div className="flex gap-2 ml-1 items-center justify-center">
                                      {medalIcon}
                                      {row.rank}
                                    </div>
                                  </td>
                                  <td className="px-1 py-4">
                                    <div className="flex items-center">
                                      {avatarUrl ? (
                                        <img
                                          src={avatarUrl}
                                          alt={row.user}
                                          className="hidden lg:block w-8 h-8 rounded-full object-cover mr-4"
                                        />
                                      ) : (
                                        <div className="hidden lg:block w-8 h-6 bg-gray-900 rounded-full mr-4" />
                                      )}
                                      <span className="font-medium text-sm truncate min-w-full">
                                        {row.user}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="w-24 pr-4 text-right font-semibold text-orange-500 text-base sm:text-lg md:text-xl">
                                    <div className="inline-flex items-center gap-1 justify-center text-center">
                                      <span className="text-sm sm:text-base md:text-lg">
                                        {row.display}
                                      </span>
                                    </div>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={rowIdx} className={`${bgClass}`}>
                  {/* Medal cell */}
                  <td className="px-1 py-4 text-center font-semibold text-base text-md lg:text-xl">
                    <div className="flex gap-2 ml-1 items-center justify-center">
                      {medalIcon}
                      {row.rank}
                    </div>
                  </td>

                  {/* Avatar and name cell */}
                  <td className="px-1 py-4">
                    <div className="flex items-center">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={row.user}
                          className="hidden lg:block w-8 h-8 rounded-full object-cover mr-4"
                        />
                      ) : (
                        <div className="hidden lg:block w-8 h-6 bg-gray-300 rounded-full mr-4" />
                      )}
                      <span className="font-medium text-sm truncate min-w-[4.5rem] max-w-[15rem]">
                        {row.user}
                      </span>
                    </div>
                  </td>

                  {/* Score cell */}
                  <td className="px-6 py-4 text-right font-semibold text-orange-500 text-base sm:text-lg md:text-xl">
                    <div className="inline-flex items-center gap-1 justify-center text-center">
                      <span className="text-sm sm:text-base md:text-lg">
                        {row.display}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  if (selectedLeaderboard === 0) {
    // Render "All" leaderboard with all tables side by side
    const numLeaderboardsToRender = leaderboardNames.length - 1;
    const numColsSm = Math.min(numLeaderboardsToRender, 1);
    const numColMd = Math.min(numLeaderboardsToRender, 2);
    const numColLg = Math.min(numLeaderboardsToRender, 4);

    return (
      <div
        className={`grid grid-cols-${numColsSm} md:grid-cols-${numColMd} lg:grid-cols-${numColLg} gap-2 w-full max-w-9xl rounded-lg`}
      >
        {leaderboardNames.slice(1).map((_, idx) => (
          <div key={idx} className="w-full">
            {renderSingleTable(idx + 1)}
          </div>
        ))}
      </div>
    );
  }

  // Render single leaderboard
  return (
    <div className="w-full max-w-3xl rounded-lg">
      {renderSingleTable(selectedLeaderboard)}
    </div>
  );
}
