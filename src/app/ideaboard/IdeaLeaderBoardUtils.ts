import {
  IdeaData,
  IdeaLeaderBoardData,
  IdeaLeaderBoardResult,
  IdeaLeaderBoardSummary,
} from "./types";

export const IdeaLeaderBoardUtils = (
  ideadata: IdeaData[],
  monthYear: string, // format: "YYYY-MM"
  currentUserEmail: string,
  ideacountmultiplier: number,
  idealikemultiplier: number,
  filterBy: "likecount" | "ideacount" | "kudoscount" = "ideacount"
): IdeaLeaderBoardResult => {
  let userMap: Record<string, IdeaLeaderBoardData> = {};
  const filteredData = ideadata.filter((item) => {
    return item.IDEABOARD_CREATED_DATE.startsWith(monthYear);
  });

  // Build leaderboard
  filteredData.forEach((item) => {
    const userId = item.IDEABOARD_CREATED_BY;

    if (userMap[userId]) {
      userMap[userId].ideas += 1;
      userMap[userId].likes += item.IDEABOARD_LIKE_COUNT;
    } else {
      userMap[userId] = {
        name: item.IDEABOARD_CREATED_BY_SHORT_DESCRIPTION,
        avatar: item.IDEABOARD_AVATAR_FILENAME,
        ideas: 1,
        likes: item.IDEABOARD_LIKE_COUNT,
        points: 0,
        rank: 0,
      };
    }
  });

  // Calculate points
  Object.values(userMap).forEach((item) => {
    item.points =
      filterBy === "likecount"
        ? idealikemultiplier * item.likes
        : ideacountmultiplier * item.ideas;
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
  const userIdeas = filteredData.filter(
    (item) => item.IDEABOARD_CREATED_BY === currentUserEmail
  );

  const totalLikes = userIdeas.reduce(
    (sum, idea) => sum + idea.IDEABOARD_LIKE_COUNT,
    0
  );

  const trendingIdeas = userIdeas.filter(
    (idea) => idea.IDEABOARD_LIKE_COUNT > 2
  ).length;

  const ideaDatesSet = new Set(
    userIdeas.map((idea) => idea.IDEABOARD_CREATED_DATE.slice(0, 10))
  );

  // Convert dates to sorted array of Date objects
  const sortedDates = Array.from(ideaDatesSet)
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

  const summary: IdeaLeaderBoardSummary = {
    totalLikes,
    totalIdeas: userIdeas.length,
    trendingIdeas,
    maxIdeaStreak: maxStreak,
  };

  return {
    leaderboard: rankedArray,
    summary,
  };
};

export const getIdeaAvailMonths = (ideadata: IdeaData[]): string[] => {
  const months = new Set<string>();
  ideadata.forEach((idea) => {
    const month = idea.IDEABOARD_CREATED_DATE.slice(0, 7);
    months.add(month);
  });
  return Array.from(months).sort().reverse();
};
