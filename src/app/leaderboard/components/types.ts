import { LeaderboardPair, Organized } from "@/lib/utils";
import { User } from "next-auth";

export interface LeaderboardContainerProps {
  user: User | null;
  data: Organized;
  months: string[];
  leaderboardNames: string[];
  teams: string[];
}

export interface HeaderProps {
  userName: string | null | undefined;
  months: string[];
  teams: string[];
  activeTab: string;
  setActiveTabAction: (tab: string) => void;
  selectedTeam: string;
  setSelectedTeamAction: (team: string) => void;
}

export interface HeaderCalendarProps {
  activeTab: string;
  months: string[];
  setActiveTabAction: (tab: string) => void;
}

export interface HeaderTeamPickerProps {
  teams: string[];
  selectedTeam: string;
  setSelectedTeamAction: (team: string) => void;
}

export interface HeaderProps {
  userName: string | null | undefined;
  activeTab: string;
  months: string[];
  setActiveTabAction: (tab: string) => void;
}

export interface MetricsProps {
  user: User | null;
  selectedTeam: string;
  months: string[];
  activeTab: string;
  loading: boolean;
  data: Organized;
  leaderboardNames: string[];
}

export interface MetricCardProps {
  title: string;
  value: number | null;
  teamValue: string | null;
  displayValue: string;
  growth: number | null;
  rank: number | null;
  selectedTeam: string;
}

export interface LeaderboardProps {
  user: User | null;
  loading: boolean;
  data: Record<string, LeaderboardPair>;
  leaderboardNames: string[];
  selectedLeaderboard: number;
  selectedTeam: string;
  setSelectedLeaderboard: (i: number) => void;
}

export interface LeaderboardSelectorProps {
  data: Record<string, LeaderboardPair>;
  tabs: string[];
  activeIndex: number;
  setActiveIndexAction: (i: number) => void;
}

export interface LeaderboardTableProps {
  user: User | null;
  loading: boolean;
  data: Record<string, LeaderboardPair>;
  leaderboardNames: string[];
  selectedLeaderboard: number;
  selectedTeam: string;
}
