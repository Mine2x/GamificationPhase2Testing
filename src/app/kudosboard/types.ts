import { Constants } from "@/types/constant";
import { UserInfo } from "@/types/user";
import { Session } from "next-auth";

//////////// kudosboard types and interfaces ////////////
export type LikeData = {
  [key: string]: any;
};

export type KudosData = {
  [key: string]: any;
};

export interface AddKudosDialogProps {
  userinfo: UserInfo;
  allusersdata: any[];
  allbadgesdata: any[];
  kudostokens: KudosTokenData;
  constants: Constants;
  rowsetter: (field: any) => void;
}

export interface ViewsKudosProps {
  row: any;
  rowsetter: (field: any) => void;
  userinfo: UserInfo;
  kudoslikedata: Set<string>;
  likestatus: boolean;
  allbadgesdata: any[];
  validbadgesdata: any[];
  constants: Constants;
}

export type KudosTokenData = {
  USER_NAME: string;
  ITEM_NAME: string;
  ITEM_QUANTITY: number;
  LAST_MODIFIED_DATE: string;
  LAST_MODIFIED_BY: string;
  ITEM_TYPE: string;
  ITEM_FILENAME: string;
};

export type Badge = {
  Kudos_Badge_Name: string;
  Kudos_Badge_Description: string;
  Kudos_Badge_Icon_Filename: string;
};

export interface KudosDataCardProps {
  kudosdata: KudosData[];
  userinfo: UserInfo;
  allusersdata: UserInfo[];
  allbadgesdata: any[];
  validbadgesdata: any[];
  kudostokens: KudosTokenData;
  userkudoslikedata: LikeData[];
  kudoslikedata: LikeData[];
  constants: Constants;
}

export interface KudosLeaderboardProps {
  kudosData: KudosData[];
  useremail: string;
  constants: Constants;
}

export type KudosLeaderBoardData = {
  ["name"]: string;
  ["avatar"]: string;
  ["kudos"]: number;
  ["likes"]: number;
  ["points"]: number;
  ["rank"]: number;
};

export interface KudosLeaderBoardSummary {
  totalLikes: number;
  totalKudos: number;
  trendingKudos: number;
  maxKudoStreak: number;
}

export interface KudosLeaderBoardResult {
  leaderboard: KudosLeaderBoardData[];
  summary: KudosLeaderBoardSummary;
}

export interface mappedKudosBadge {
  name: string;
  desc: string;
  color: string;
  selected: string;
}

//////////// both ////////////

export interface DropdownSortProps {
  sortField: string;
  setSortField: (field: string) => void;
  sortDirection: string;
  setSortDirection: (direction: string) => void;
}

export interface KudosViewProps {
  session: Session;
  kudosdata: KudosData[];
  kudoslikedata: LikeData[];
  userinfo: UserInfo;
  allusersdata: UserInfo[];
  allbadgesdata: any[];
  kudostokens: KudosTokenData;
  constants: Constants;
}

export type RawUser = {
  USER_SHORT_DESCRIPTION: string;
  USER_NAME: string;
  AVATAR_FILENAME: string;
  USER_IS_LOCKED: boolean;
};
