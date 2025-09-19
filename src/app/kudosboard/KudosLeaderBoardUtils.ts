import {
  KudosData,
  KudosLeaderBoardData,
  KudosLeaderBoardResult,
  KudosLeaderBoardSummary,
} from "./types";

export const KudoLeaderBoardUtils = (
  kudosdata: KudosData[],
  monthYear: string, // format: "YYYY-MM"
  currentUserEmail: string,
  kudoscountmultiplier: number,
  kudoslikemultiplier: number,
  filterBy: "kudoscount" | "ideacount" | "likecount" = "kudoscount"
): KudosLeaderBoardResult => {
  let userMap: Record<string, KudosLeaderBoardData> = {};
  const filteredData = kudosdata.filter((item) => {
    return item.KUDOBOARD_CREATED_DATE.startsWith(monthYear);
  });

  // Build leaderboard
  filteredData.forEach((item) => {
    const userId = item.KUDOBOARD_RECIPIENT;

    if (userMap[userId]) {
      userMap[userId].kudos += 1;
      userMap[userId].likes += item.KUDOBOARD_LIKE_COUNT;
    } else {
      userMap[userId] = {
        name: item.KUDOBOARD_RECIPIENT_SHORT_DESCRIPTION,
        avatar: item.KUDOBOARD_RECIPIENT_AVATAR_FILENAME,
        kudos: 1,
        likes: item.KUDOBOARD_LIKE_COUNT,
        points: 0,
        rank: 0,
      };
    }
  });

  // Calculate points
  Object.values(userMap).forEach((item) => {
    item.points =
      filterBy == "kudoscount"
        ? kudoscountmultiplier * item.kudos
        : kudoslikemultiplier * item.likes;
  });

  // Rank users
  const rankedArray = Object.values(userMap).sort(
    (a, b) => b.points - a.points
  );

  let currentRank = 1;
  rankedArray.forEach((user) => {
    user.rank = currentRank;
    currentRank++;
    // }
  });

  // --- Summary for current user ---
  const userKudos = filteredData.filter(
    (item) => item.KUDOBOARD_RECIPIENT === currentUserEmail
  );

  const totalLikes = userKudos.reduce(
    (sum, idea) => sum + idea.KUDOBOARD_LIKE_COUNT,
    0
  );

  const trendingKudos = userKudos.filter(
    (idea) => idea.KUDOBOARD_LIKE_COUNT > 2
  ).length;

  const kudosDatesSet = new Set(
    userKudos.map((kudos) => kudos.KUDOBOARD_CREATED_DATE.slice(0, 10))
  );

  // Convert dates to sorted array of Date objects
  const sortedDates = Array.from(kudosDatesSet)
    .map((dateStr) => new Date(dateStr))
    .sort((a, b) => a.getTime() - b.getTime());

  let maxStreak = 0;
  let currentStreak = 0;
  let prevDate: Date | null = null;

  for (let date of sortedDates) {
    if (prevDate) {
      // calculate time difference (in days) between current date and prev date
      const diff = (date.getTime() - prevDate.getTime()) / (1000 * 3600 * 24);
      // if time diff 1 day, increase streak
      if (diff === 1) {
        currentStreak++;
      } else if (diff > 1) {
        // time diff > 1 day, streak broken
        currentStreak = 1;
      }
    } else {
      // first date
      currentStreak = 1;
    }
    // update if new max is found
    maxStreak = Math.max(maxStreak, currentStreak);
    prevDate = date;
  }

  const summary: KudosLeaderBoardSummary = {
    totalLikes,
    totalKudos: userKudos.length,
    trendingKudos,
    maxKudoStreak: maxStreak,
  };

  return {
    leaderboard: rankedArray,
    summary,
  };
};

export const getIdeaAvailMonths = (kudosdata: KudosData[]): string[] => {
  const months = new Set<string>();
  kudosdata.forEach((kudos) => {
    const month = kudos.KUDOBOARD_CREATED_DATE.slice(0, 7);
    months.add(month);
  });
  return Array.from(months).sort().reverse();
};
