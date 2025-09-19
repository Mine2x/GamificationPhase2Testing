import React, { useEffect, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { MonthRangeSelectProps } from "../types";
import { startOfMonth } from "date-fns";
import MonthPicker from "./MonthPicker";

function MonthRangeSelect({
  userTeamMonths,
  selectedTeam,
  fromYearMonth,
  toYearMonth,
  setFromYearMonth,
  setToYearMonth,
}: MonthRangeSelectProps) {
  // Get available months for the selected team
  const availableMonths = useMemo(() => {
    const teamMonths = userTeamMonths.get(selectedTeam);
    if (!teamMonths) return [];

    return Array.from(teamMonths).sort();
  }, [userTeamMonths, selectedTeam]);

  // Convert string months to Date objects for calendar
  const availableDates = useMemo(() => {
    return availableMonths.map((monthStr) => {
      const year = parseInt(monthStr.substring(0, 4));
      const month = parseInt(monthStr.substring(4, 6)) - 1; // Month is 0-indexed in Date
      return startOfMonth(new Date(year, month));
    });
  }, [availableMonths]);

  // Convert yearMonth string to Date
  const convertYearMonthToDate = (yearMonth: string): Date | undefined => {
    if (!yearMonth) return undefined;
    const year = parseInt(yearMonth.substring(0, 4));
    const month = parseInt(yearMonth.substring(4, 6)) - 1;
    return startOfMonth(new Date(year, month));
  };

  // Convert Date to yearMonth string
  const convertDateToYearMonth = (date: Date | undefined): string => {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}${month}`;
  };

  // Current selected dates
  const [fromDate, setFromDate] = useState<Date | undefined>(
    convertYearMonthToDate(fromYearMonth)
  );
  const [toDate, setToDate] = useState<Date | undefined>(
    convertYearMonthToDate(toYearMonth)
  );

  // Sync with parent state
  useEffect(() => {
    setFromDate(convertYearMonthToDate(fromYearMonth));
  }, [fromYearMonth]);

  useEffect(() => {
    setToDate(convertYearMonthToDate(toYearMonth));
  }, [toYearMonth]);

  // Get min and max dates for calendar
  const minDate = availableDates.length > 0 ? availableDates[0] : undefined;
  const maxDate =
    availableDates.length > 0
      ? availableDates[availableDates.length - 1]
      : undefined;

  // Disable dates that are not available
  const disableDate = (date: Date) => {
    const monthStart = startOfMonth(date);
    return !availableDates.some(
      (availableDate) => availableDate.getTime() === monthStart.getTime()
    );
  };

  // Handle from date change
  const handleFromDateChange = (date: Date | undefined) => {
    setFromDate(date);
    const yearMonth = convertDateToYearMonth(date);
    setFromYearMonth(yearMonth);

    // If to date is before from date, update it
    if (date && toDate && date > toDate) {
      setToDate(date);
      setToYearMonth(yearMonth);
    }
  };

  // Handle to date change
  const handleToDateChange = (date: Date | undefined) => {
    setToDate(date);
    const yearMonth = convertDateToYearMonth(date);
    setToYearMonth(yearMonth);
  };

  // Auto-set range when team changes
  useEffect(() => {
    if (availableMonths.length > 0) {
      const minMonth = availableMonths[0];
      const maxMonth = availableMonths[availableMonths.length - 1];

      if (!fromYearMonth || !availableMonths.includes(fromYearMonth)) {
        setFromYearMonth(minMonth);
      }

      if (!toYearMonth || !availableMonths.includes(toYearMonth)) {
        setToYearMonth(maxMonth);
      }
    }
  }, [
    availableMonths,
    fromYearMonth,
    toYearMonth,
    setFromYearMonth,
    setToYearMonth,
  ]);

  if (availableMonths.length === 0) {
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium">Month Range</Label>
        <div className="text-sm text-muted-foreground">
          No data available for selected team
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Select Month Range</Label>

      <div className="grid grid-cols-1 gap-4">
        {/* From Month Picker */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">From</Label>
          <MonthPicker
            date={fromDate}
            onSelect={handleFromDateChange}
            placeholder="Start month..."
            disabled={disableDate}
            fromDate={minDate}
            toDate={toDate || maxDate}
          />
        </div>

        {/* To Month Picker */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">To</Label>
          <MonthPicker
            date={toDate}
            onSelect={handleToDateChange}
            placeholder="End month..."
            disabled={disableDate}
            fromDate={fromDate || minDate}
            toDate={maxDate}
          />
        </div>
      </div>
    </div>
  );
}

export default MonthRangeSelect;
