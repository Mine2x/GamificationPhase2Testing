import { useQuery } from "@tanstack/react-query";

export const useLeaderboardData = () => {
  return useQuery({
    queryKey: ["leaderboard", "all"],
    queryFn: async () => {
      const resp = await fetch(`/api/leaderboard?type=get_all`);
      const json = await resp.json();
      if (!json.data) throw new Error("No data found");
      return json.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
