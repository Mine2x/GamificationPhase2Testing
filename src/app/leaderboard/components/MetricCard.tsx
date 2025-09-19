import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TrendingDown, TrendingUp } from "lucide-react";
import { MetricCardProps } from "./types";
import FieryRankBadge from "./FieryRankBadge";

// Single metric card component
export default function MetricCard({
  title,
  value,
  teamValue,
  displayValue,
  growth,
  rank,
  selectedTeam,
}: MetricCardProps) {
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardDescription className="h-12">{title}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
          {value != null ? displayValue : "0"}
        </CardTitle>
        <div className="text-md italic">
          {teamValue && <Badge>Team Avg: {teamValue}</Badge>}
        </div>
        <CardAction>
          <div className="flex flex-col gap-2 items-end">
            {growth != null && (
              <Badge variant="outline" className="flex items-center gap-1">
                {growth > 0 ? (
                  <TrendingUp className="text-[var(--positive-metric)]" />
                ) : growth < 0 ? (
                  <TrendingDown className="text-[var(--negative-metric)]" />
                ) : (
                  <span>-</span>
                )}
                <span
                  className={
                    growth! > 0
                      ? "text-[var(--positive-metric)] font-medium"
                      : growth < 0
                      ? "text-[var(--negative-metric)] font-medium"
                      : ""
                  }
                >
                  {Math.abs(growth).toFixed(1)}%
                </span>
              </Badge>
            )}
            {rank ? <FieryRankBadge rank={rank} /> : null}
          </div>
        </CardAction>
      </CardHeader>
      {growth != null && (
        <CardFooter className="flex-col items-start text-sm">
          <div className="line-clamp-1 flex font-medium">
            {growth > 0 ? (
              <span className="flex items-center gap-1">
                <TrendingUp className="size-4" />
                Trending up
              </span>
            ) : growth < 0 ? (
              <span className="flex items-center gap-1">
                <TrendingDown className="size-4" />
                Trending down
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <div className="h-4 w-4 rounded-full bg-gray-400" />
                No change
              </span>
            )}
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
