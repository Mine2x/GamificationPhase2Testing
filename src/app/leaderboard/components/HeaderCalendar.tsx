import { Button } from "@/components/ui/button";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { HeaderCalendarProps } from "./types";

function HeaderCalendar({
  activeTab,
  setActiveTabAction,
  months,
}: HeaderCalendarProps) {
  const [showCalendar, setShowCalendar] = useState(false);
  const currentIndex = months.indexOf(activeTab);

  // Navigation functions
  const goToPrevious = () => {
    if (currentIndex < months.length - 1) {
      setActiveTabAction(months[currentIndex + 1]);
    }
  };

  const goToNext = () => {
    if (currentIndex > 0) {
      setActiveTabAction(months[currentIndex - 1]);
    }
  };

  //   Date functions
  const formatMonthDisplay = (month: string) => {
    if (!month) {
      return "No data";
    }
    // Takes in date in the form of YYYYMM
    const year = month.substring(0, 4);
    const monthNum = month.substring(4, 6);
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    return `${monthNames[Number.parseInt(monthNum) - 1]} ${year}`;
  };

  const createCalendarData = () => {
    const years: { [year: string]: string[] } = {};

    months.forEach((month) => {
      const year = month.substring(0, 4);
      if (!years[year]) {
        years[year] = [];
      }
      years[year].push(month);
    });

    // Sort years and months
    Object.keys(years).forEach((year) => {
      years[year].sort();
    });

    return years;
  };

  const calendarData = createCalendarData();
  const sortedYears = Object.keys(calendarData).sort().reverse();

  const getMonthName = (month: string) => {
    const monthNum = month.substring(4, 6);
    const monthNames = [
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
    return monthNames[Number.parseInt(monthNum) - 1] || "No data";
  };

  return (
    <div>
      {/* Month Navigation */}
      <div className="flex items-center gap-2 bg-black/20 backdrop-blur-sm rounded-lg border border-purple-400/30 p-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={goToNext}
          disabled={currentIndex <= 0}
          className="text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          onClick={() => setShowCalendar(!showCalendar)}
          className="text-white hover:bg-white/10 px-4 py-2 min-w-[160px] flex items-center gap-2"
        >
          <Calendar className="h-4 w-4" />
          <span>{formatMonthDisplay(activeTab)}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={goToPrevious}
          disabled={currentIndex >= months.length - 1}
          className="text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Calendar Picker */}
      {showCalendar && (
        <div className="absolute z-50 bg-purple-900/95 backdrop-blur-sm border border-purple-400/30 rounded-lg p-4 shadow-xl min-w-[320px]">
          <div className="space-y-4">
            {sortedYears.map((year) => (
              <div key={year}>
                <h3 className="text-white font-semibold mb-3 text-center text-lg">
                  {year}
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {calendarData[year].map((month) => (
                    <Button
                      key={month}
                      variant={month === activeTab ? "default" : "ghost"}
                      size="sm"
                      onClick={() => {
                        setActiveTabAction(month);
                        setShowCalendar(false);
                      }}
                      className={`text-sm ${
                        month === activeTab
                          ? "bg-white text-black shadow-md"
                          : "text-white hover:bg-white/10 border border-white/20"
                      }`}
                    >
                      {getMonthName(month)}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center mt-4 pt-3 border-t border-purple-400/30">
            <span className="text-white/60 text-xs">
              {months.length} months available
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCalendar(false)}
              className="text-white hover:bg-white/10"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default HeaderCalendar;
