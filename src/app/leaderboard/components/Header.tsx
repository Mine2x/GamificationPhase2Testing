import React from "react";
import { HeaderProps } from "./types";
import HeaderCalendar from "./HeaderCalendar";
import HeaderTeamPicker from "./HeaderTeamPicker";

export default function Header({
  userName,
  months,
  teams,
  activeTab,
  setActiveTabAction,
  selectedTeam,
  setSelectedTeamAction,
}: HeaderProps) {
  return (
    <div className="flex items-center justify-center mt-auto mb-8 max-w-6xl mx-auto gap-6">
      <div className="flex items-center gap-4">
        <HeaderCalendar
          activeTab={activeTab}
          setActiveTabAction={setActiveTabAction}
          months={months}
        />

        <HeaderTeamPicker
          teams={teams}
          selectedTeam={selectedTeam}
          setSelectedTeamAction={setSelectedTeamAction}
        />
      </div>

      {/* Player name */}
      <div className="bg-black/30 backdrop-blur-sm rounded-lg px-6 py-3 border border-purple-400/30">
        <h1 className="text-white text-xl font-semibold">{userName}</h1>
      </div>
    </div>
  );
}
