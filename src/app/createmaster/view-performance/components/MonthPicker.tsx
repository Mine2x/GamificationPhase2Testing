import React, { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface MonthPickerProps {
  date: Date | undefined;
  onSelect: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: (date: Date) => boolean;
  fromDate?: Date;
  toDate?: Date;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function MonthPicker({
  date,
  onSelect,
  placeholder = "Pick a month",
  disabled,
  fromDate,
  toDate,
}: MonthPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(
    date?.getFullYear() || new Date().getFullYear()
  );

  const isMonthDisabled = (year: number, monthIndex: number) => {
    const testDate = new Date(year, monthIndex, 1);

    if (disabled && disabled(testDate)) return true;
    if (fromDate && testDate < fromDate) return true;
    if (toDate && testDate > toDate) return true;

    return false;
  };

  const handleMonthSelect = (monthIndex: number) => {
    const newDate = new Date(viewYear, monthIndex, 1);
    onSelect(newDate);
    setIsOpen(false);
  };

  const getYearRange = () => {
    const currentYear = new Date().getFullYear();
    const minYear = fromDate?.getFullYear() || currentYear - 5;
    const maxYear = toDate?.getFullYear() || currentYear + 1;

    const years = [];
    for (let year = minYear; year <= maxYear; year++) {
      years.push(year);
    }
    return years;
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !date && "text-muted-foreground"
          )}
        >
          <Calendar className="mr-2 h-4 w-4" />
          {date ? format(date, "MMM yyyy") : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="p-3">
          {/* Year Navigation */}
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setViewYear((prev) => prev - 1)}
              disabled={fromDate && viewYear <= fromDate.getFullYear()}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <select
              value={viewYear}
              onChange={(e) => setViewYear(parseInt(e.target.value))}
              className="px-3 py-1 rounded border"
            >
              {getYearRange().map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setViewYear((prev) => prev + 1)}
              disabled={toDate && viewYear >= toDate.getFullYear()}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Month Grid */}
          <div className="grid grid-cols-3 gap-2">
            {MONTHS.map((month, index) => {
              const isSelected =
                date &&
                date.getFullYear() === viewYear &&
                date.getMonth() === index;

              const disabled = isMonthDisabled(viewYear, index);

              return (
                <Button
                  key={month}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  className="h-8"
                  disabled={disabled}
                  onClick={() => handleMonthSelect(index)}
                >
                  {month}
                </Button>
              );
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default MonthPicker;
