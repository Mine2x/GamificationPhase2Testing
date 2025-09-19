import React from "react";
import { HeaderTeamPickerProps } from "./types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Users } from "lucide-react";

function HeaderTeamPicker({
  teams,
  selectedTeam,
  setSelectedTeamAction,
}: HeaderTeamPickerProps) {
  return (
    <Select value={selectedTeam} onValueChange={setSelectedTeamAction}>
      <SelectTrigger className="w-48 bg-black/20 backdrop-blur-sm border border-purple-400/30 text-white [&>svg]:!text-white">
        <div className="flex items-center gap-2">
          <Users className="text-white h-4 w-4" />
          <SelectValue placeholder="Select team" />
        </div>
      </SelectTrigger>
      <SelectContent className="text-white bg-purple-900/95 backdrop-blur-sm border border-purple-400/30 max-h-60 [&>svg]:!text-white">
        {teams.map((team) => (
          <SelectItem
            key={team}
            value={team}
            className="text-white hover:bg-purple-700/50 focus:bg-purple-700/50 [&>svg]:!text-white"
          >
            <div className="flex items-center gap-2">
              <span className="text-white">{team}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default HeaderTeamPicker;
