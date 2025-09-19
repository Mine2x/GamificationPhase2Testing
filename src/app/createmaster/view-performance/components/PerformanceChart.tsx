"use client";

import React, { memo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
  Legend,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer } from "@/components/ui/chart";
import { PerformanceChartProps } from "../types"; // Import from types
import { AlertTriangle } from "lucide-react";

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-background border rounded-lg p-3 shadow-lg">
        <p className="font-medium">{label}</p>
        <p className="text-[var(--chart-2)]">
          <span className="font-medium">User Score:</span> {data.userScore}
          {data.displayUnit && <span className="ml-1">{data.displayUnit}</span>}
        </p>
        <p className="text-[var(--chart-1)]">
          <span className="font-medium">Team Average:</span> {data.teamAverage}
          {data.displayUnit && <span className="ml-1">{data.displayUnit}</span>}
        </p>
        <p
          className={`font-medium ${
            data.userScore > data.teamAverage
              ? "text-[var(--positive-metric)]"
              : data.userScore < data.teamAverage
              ? "text-[var(--negative-metric)]"
              : ""
          }`}
        >
          <span>Difference:</span>{" "}
          {data.userScore > data.teamAverage ? "+" : ""}
          {data.userScore - data.teamAverage}
        </p>
      </div>
    );
  }
  return null;
};

// Memoize the entire component to prevent unnecessary re-renders
const PerformanceChart = memo(
  ({ title, selectedUser, data }: PerformanceChartProps) => {
    const chartConfig = {
      userScore: {
        label: `${selectedUser?.userName}'s Performance`,
        color: "hsl(var(--chart-1))",
      },
      teamAverage: {
        label: "Team Average",
        color: "hsl(var(--chart-2))",
      },
    };

    // Handle empty data
    if (!data || data.length === 0) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[50vh] flex flex-col items-center justify-center text-destructive">
              <AlertTriangle className="w-12 h-12 mb-4" />
              <h2 className="text-xl font-semibold">No data available</h2>
            </div>
          </CardContent>
        </Card>
      );
    }

    // Calculate Y-axis domain for better visualization
    const allValues = data.flatMap((d) => [d.userScore, d.teamAverage]);
    const minValue = Math.min(...allValues);
    const maxValue = Math.max(...allValues);

    // Check if any data point has percentage display unit
    const hasPercentageUnit = data.some(
      (d) => d.displayUnit === "%" || d.displayUnit === "percent"
    );

    // Force maximum of 100 if displayUnit is "%"
    const cappedMaxValue = hasPercentageUnit
      ? Math.min(maxValue, 100)
      : maxValue;
    const padding = (cappedMaxValue - minValue) * 0.1 || 1;

    // Set domain with appropriate max value
    const yAxisDomain = [
      Math.max(0, minValue - padding),
      hasPercentageUnit ? 100 : cappedMaxValue + padding,
    ];

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{title}</span>
            <span className="text-sm font-normal text-muted-foreground">
              {data.length} data point{data.length !== 1 ? "s" : ""}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="w-[50vw]">
          <ChartContainer config={chartConfig}>
            <ResponsiveContainer width="100%">
              <LineChart
                data={data}
                margin={{ left: 12, right: 12, top: 5, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                  interval={0}
                />
                <YAxis
                  domain={yAxisDomain}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => Math.round(value).toString()}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  dataKey="userScore"
                  type="monotone"
                  stroke="var(--chart-2)"
                  strokeWidth={3}
                  dot={{ r: 5, strokeWidth: 2 }}
                  activeDot={{ r: 7, strokeWidth: 2 }}
                  name={`${selectedUser?.userName}'s Performance`}
                />
                <Line
                  dataKey="teamAverage"
                  type="monotone"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  dot={{ r: 4, strokeWidth: 2 }}
                  strokeDasharray={3}
                  name="Team Average"
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    );
  }
);

PerformanceChart.displayName = "PerformanceChart";

export default PerformanceChart;
