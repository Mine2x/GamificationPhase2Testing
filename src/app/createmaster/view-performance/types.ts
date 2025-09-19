import { Organized } from "@/lib/utils";
import { Session } from "next-auth";

export interface ViewPerformanceClientProps {
  session: Session;
}

export interface UsersTableProps {
  data: Organized;
  searchTerm: string;
}

export type PerformanceMetric = {
  userScore: number;
  teamAverage: number;
  displayunit: string;
  leaderboardDisplayName: string;
};

export type SelectedUser = {
  userId: string;
  userName: string;
  avatarUrl: string;
};

export interface ChartDataPoint {
  month: string;
  shortMonth: string;
  userScore: number;
  teamAverage: number;
  displayUnit: string;
  leaderboardDisplayName: string;
}

export interface UserPerformanceDialogProps {
  selectedUser: SelectedUser | null;
  userMetrics: {
    allTeamsData: Record<
      string,
      Record<string, Record<string, PerformanceMetric>>
    >;
    leaderboardNameMap: Map<string, string>;
    userTeamMonths: Map<string, Set<string>>;
  } | null;
  isOpen: boolean;
  setCloseAction: (isOpen: boolean) => void;
}

export interface TeamDropdownSelectProps {
  teams: string[];
  selectedTeam: string;
  setSelectedTeam: (team: string) => void;
}

export interface MonthRangeSelectProps {
  userTeamMonths: Map<string, Set<string>>;
  selectedTeam: string;
  fromYearMonth: string;
  toYearMonth: string;
  setFromYearMonth: (month: string) => void;
  setToYearMonth: (month: string) => void;
}

export interface LeaderboardNameSelectProps {
  selectedTeam: string;
  fromYearMonth: string;
  toYearMonth: string;
  allTeamsData: Record<
    string,
    Record<string, Record<string, PerformanceMetric>>
  >;
  leaderboardNameMap: Map<string, string>;
  selectedLeaderboardName: string;
  setSelectedLeaderboardName: (name: string) => void;
}

export interface PerformanceChartProps {
  title: string;
  selectedTeam: string;
  selectedUser: SelectedUser | null;
  data: ChartDataPoint[];
}
