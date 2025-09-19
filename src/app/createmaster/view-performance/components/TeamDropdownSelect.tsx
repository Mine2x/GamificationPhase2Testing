import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TeamDropdownSelectProps } from "../types";
import { Label } from "@/components/ui/label";

function TeamDropdownSelect({
  teams,
  selectedTeam,
  setSelectedTeam,
}: TeamDropdownSelectProps) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Select Team</Label>
      <Select value={selectedTeam} onValueChange={setSelectedTeam}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Choose a team..." />
        </SelectTrigger>
        <SelectContent>
          {teams.map((team) => (
            <SelectItem key={team} value={team}>
              {team}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default TeamDropdownSelect;
