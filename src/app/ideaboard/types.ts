import { Constants } from "@/types/constant";
import { UserInfo } from "@/types/user";
import { Session } from "next-auth";

//////////// ideaboard types and interfaces ////////////

export interface AddIdeaDialogProps {
  userinfo: UserInfo;
  rowsetter: (field: any) => void;
  ideacatdata: IdeaCatData[];
  constants: Constants;
}

export interface IdeaKudoCalendarProps {
  availMonths: string[];
  monthYear: string;
  setMonthYear: (month: string) => void;
}

export interface IdeaLeaderboardProps {
  ideaData: IdeaData[];
  useremail: string;
  constants: Constants;
}

export type IdeaData = {
  [key: string]: any;
};

export type IdeaCatData = {
  name: string;
  desc: string;
  icon: string;
  color: string;
};

export type LikeData = {
  [key: string]: any;
};

export type KudoBadgesData = {
  name: string;
  desc: string;
  color: string;
  selected: string;
};

export type CommentData = {
  [key: string]: any;
};

export type IdeaLeaderBoardData = {
  ["name"]: string;
  ["avatar"]: string;
  ["ideas"]: number;
  ["likes"]: number;
  ["points"]: number;
  ["rank"]: number;
};

export interface IdeaDataCardProps {
  ideadata: IdeaData[];
  ideacatdata: IdeaCatData[];
  validideacatdata: IdeaCatData[];
  useridealikedata: LikeData[];
  idealikedata: LikeData[];
  userinfo: UserInfo;
  constants: Constants;
}

export interface IdeaLeaderBoardSummary {
  totalLikes: number;
  totalIdeas: number;
  trendingIdeas: number;
  maxIdeaStreak: number;
}

export interface IdeaLeaderBoardResult {
  leaderboard: IdeaLeaderBoardData[];
  summary: IdeaLeaderBoardSummary;
}

export interface mappedIdeaCat {
  name: string;
  desc: string;
  icon: string;
  color: string;
  selected: string;
}

export type ViewDialogProps = {
  row: any;
  rowsetter: (field: any) => void;
  userinfo: UserInfo;
  idealikedata: Set<string>;
  likestatus: boolean;
  catdata: any[];
  validcatdata: any[];
  constants: Constants;
};

//////////// both ////////////

export interface DropdownSortProps {
  sortField: string;
  setSortField: (field: string) => void;
  sortDirection: string;
  setSortDirection: (direction: string) => void;
}

export interface DropdownFilterProps {
  filterField: string;
  setFilterField: (field: "ideacount" | "kudoscount" | "likecount") => void;
  boardType: "ideaboard" | "kudosboard";
}

export interface IdeaViewProps {
  session: Session;
  ideadata: IdeaData[];
  ideacatdata: IdeaCatData[];
  idealikedata: LikeData[];
  userinfo: UserInfo;
  constants: Constants;
}

export type RawUser = {
  USER_SHORT_DESCRIPTION: string;
  USER_NAME: string;
  AVATAR_FILENAME: string;
};
