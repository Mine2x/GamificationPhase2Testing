"use client";

import { useConstants } from "@/app/providers/ConstantsContext";
import { Organized, organizeLeaderboardData } from "@/lib/utils";
import React, { useMemo } from "react";
import { ViewPerformanceClientProps } from "../types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertTriangle, LineChart, RefreshCcw, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import CustomSpinner from "@/components/customspinner";
import UsersTable from "./UsersTable";
import { useLeaderboardData } from "@/hooks/useLeaderboardData";
import { useState } from "react";

function ViewPerformanceClient({ session }: ViewPerformanceClientProps) {
  const constants = useConstants();
  const [searchTerm, setSearchTerm] = useState("");

  // Use custom useQuery hook instead of manual fetching from API
  const { data: rawData, isLoading: loading, refetch } = useLeaderboardData();

  // Memoize the organized data to avoid recalculating on every render
  const leaderboardData: {
    setMonths: Set<string>;
    setLeaderboardNames: Set<string>;
    setTeams: Set<string>;
    data: Organized;
  } | null = useMemo(() => {
    if (!rawData?.length || !constants) return null;

    return organizeLeaderboardData(constants, rawData, session);
  }, [rawData, constants, session]);

  //   Refresh dataset when user clicks on refresh icon
  const handleRefresh = () => {
    refetch();
  };

  return (
    <div>
      <Card className="max-w-6xl mx-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="w-5 h-5" />
                View Performance
              </CardTitle>
              <CardDescription>
                View user performance for metrics
              </CardDescription>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <div className="flex gap-4 items-center">
                <RefreshCcw
                  className="h-4 w-4 text-muted-foreground hover:cursor-pointer"
                  onClick={handleRefresh}
                />
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="max-h-[60vh] overflow-y-scroll">
          {loading ? (
            <div className="flex items-center justify-center">
              <CustomSpinner className="text-[var(--foreground)]" />
            </div>
          ) : leaderboardData?.data ? (
            <UsersTable data={leaderboardData?.data} searchTerm={searchTerm} />
          ) : (
            <div className="h-[30vh] flex flex-col items-center justify-center text-destructive">
              <AlertTriangle className="w-12 h-12 mb-4" />
              <h2 className="text-xl font-semibold">Failed to load data</h2>
              <p>No data found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default ViewPerformanceClient;
