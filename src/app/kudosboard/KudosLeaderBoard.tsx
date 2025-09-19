"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Crown, Medal, Zap, Heart, Lightbulb, TrendingUp } from "lucide-react";
import { getIdeaAvailMonths } from "./KudosLeaderBoardUtils";
import { useState } from "react";
import IdeaKudoCalendar from "@/components/ideakudocomponents/IdeaKudoCalendar";
import { KudosLeaderboardProps } from "./types";
import { KudoLeaderBoardUtils } from "./KudosLeaderBoardUtils";
import FilterDropdown from "@/components/ideakudocomponents/IdeaKudoFilterDropdown";

export default function KudoLeaderboard({
  kudosData,
  useremail,
  constants,
}: KudosLeaderboardProps) {
  const [monthYear, setMonthYear] = useState("2025-07");
  const [filterBy, setFilterBy] = useState<
    "likecount" | "kudoscount" | "ideacount"
  >("kudoscount");
  const { leaderboard: topUsers, summary } = KudoLeaderBoardUtils(
    kudosData,
    monthYear,
    useremail,
    Number(constants.KUDOS_COUNT_LEADERBOARD_POINT_MULTIPLIER.value),
    Number(constants.KUDOS_LIKE_LEADERBOARD_POINT_MULTIPLIER.value),
    filterBy
  );
  const [selectedTab, setSelectedTab] = useState("overall");

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Medal className="h-5 w-5 text-amber-600" />;
      default:
        return (
          <span className="text-lg font-bold text-muted-foreground">
            #{rank}
          </span>
        );
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border-yellow-500/30";
      case 2:
        return "bg-gradient-to-r from-gray-400/20 to-slate-400/20 border-gray-400/30";
      case 3:
        return "bg-gradient-to-r from-amber-600/20 to-orange-500/20 border-amber-600/30";
      default:
        return "bg-card border-border";
    }
  };

  return (
    <div className="min-h-screen bg-background dark">
      <div className="border-b border-border bg-background sticky top-0 z-50"></div>

      <div className="container mx-auto px-12 py-8">
        <Tabs
          defaultValue="overall"
          className="space-y-8"
          onValueChange={setSelectedTab}
        >
          <div className="flex-col gap-4">
            <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
              <TabsTrigger value="overall">Overall</TabsTrigger>
              <TabsTrigger value="summary">Summary</TabsTrigger>
            </TabsList>
            <div className="mt-4 flex items-center justify-center">
              <IdeaKudoCalendar
                availMonths={getIdeaAvailMonths(kudosData)}
                monthYear={monthYear}
                setMonthYear={setMonthYear}
              />
              {selectedTab === "overall" && (
                <FilterDropdown
                  filterField={filterBy}
                  setFilterField={setFilterBy}
                  boardType="kudosboard"
                />
              )}
            </div>
          </div>

          <TabsContent value="overall" className="space-y-6">
            {/* top 3 podium */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {topUsers.slice(0, 3).map((user, index) => (
                <Card
                  key={index}
                  className={`${getRankBg(user.rank)} ${
                    user.rank === 1
                      ? "md:order-2 transform md:scale-105"
                      : user.rank === 2
                      ? "md:order-1"
                      : "md:order-3"
                  }`}
                >
                  <CardContent className="p-6 text-center">
                    <div className="flex justify-center mb-4">
                      {getRankIcon(user.rank)}
                    </div>
                    <Avatar className="h-16 w-16 mx-auto mb-4 ring-2 ring-border">
                      <AvatarImage
                        src={`/api/assets/${user.avatar || "Avatar_00.PNG"}?dir=avatars`}
                        alt={user.name}
                      />
                      <AvatarFallback className="bg-muted text-foreground text-lg">
                        {user.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-bold text-lg text-foreground">
                      {user.name}
                    </h3>
                    <div className="text-2xl font-bold text-foreground mb-2">
                      {user.points.toLocaleString()}
                    </div>
                    <div className="flex justify-center gap-4 text-sm text-muted-foreground">
                      <span>{user.kudos} kudos</span>
                      <span>{user.likes} likes</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* rest of the rankings */}
            <div className="space-y-3">
              {topUsers
                .sort((a, b) => a.rank - b.rank)
                .slice(3)
                .map((user, index) => (
                  <Card
                    key={index}
                    className="bg-card border-border hover:bg-muted/50 transition-colors"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-muted">
                          {getRankIcon(user.rank)}
                        </div>

                        <Avatar className="h-12 w-12 ring-2 ring-border">
                          <AvatarImage
                            src={`/api/assets/${user.avatar || "Avatar_00.PNG"}?dir=avatars`}
                            alt={user.name}
                          />
                          <AvatarFallback className="bg-muted text-foreground">
                            {user.avatar}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground">
                              {user.name}
                            </h3>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-xl font-bold text-foreground">
                            {user.points.toLocaleString()}
                          </div>
                          <div className="flex gap-3 text-sm text-muted-foreground">
                            <span>{user.kudos} kudos</span>
                            <span>{user.likes} likes</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>

          <TabsContent value="monthly" className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-center text-foreground">
                  December 2024 Champions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topUsers
                    .sort((a, b) => a.rank - b.rank)
                    .slice(0, 5)
                    .map((user, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-4 p-3 rounded-lg bg-muted/30"
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted">
                          <span className="font-bold text-foreground">
                            #{index + 1}
                          </span>
                        </div>
                        <Avatar className="h-10 w-10">
                          <AvatarImage src="/placeholder.svg" alt={user.name} />
                          <AvatarFallback className="bg-muted text-foreground">
                            {user.avatar}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground">
                            {user.name}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {Math.floor(user.points * 0.3)} points this month
                          </p>
                        </div>
                        <Badge variant="outline">
                          {Math.floor(user.kudos * 0.4)} kudos
                        </Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="summary" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-foreground">
                    <Heart className="h-6 w-6 text-red-500" />
                    Total Likes This Month
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-muted-foreground">
                    {summary.totalLikes}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-foreground">
                    <Lightbulb className="h-6 w-6 text-blue-500" />
                    Total Kudos Received This Month
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-muted-foreground">
                    {summary.totalKudos}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-foreground">
                    <TrendingUp className="h-6 w-6 text-green-500" />
                    Trending Kudos
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-muted-foreground">
                    {summary.trendingKudos}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-foreground">
                    <Zap className="h-6 w-6 text-yellow-500" />
                    Max Kudos Receive Streak
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-muted-foreground">
                    {summary.maxKudoStreak} day
                    {summary.maxKudoStreak !== 1 ? "s" : ""}
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
