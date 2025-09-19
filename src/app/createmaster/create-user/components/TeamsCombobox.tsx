"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Command,
  CommandList,
  CommandInput,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { CheckIcon, ChevronDownIcon, X } from "lucide-react";
import { Team } from "@/app/api/auth/auth";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface TeamsComboboxProps {
  teams: Team[];
  selected: Team[];
  onChangeSelectionAction: (newSelection: Team[]) => void;
}

export function TeamsCombobox({
  teams = [],
  selected,
  onChangeSelectionAction: onChange,
}: TeamsComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Filter teams by name
  const filtered = teams.filter((t) =>
    t.USER_TEAM_NAME.toLowerCase().includes(query.toLowerCase())
  );

  const removeTeam = (teamToRemove: Team) => {
    onChange(
      selected.filter((t) => t.USER_TEAM_NAME !== teamToRemove.USER_TEAM_NAME)
    );
  };

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between min-h-[40px] h-auto bg-transparent"
            aria-label="Select teams"
          >
            <span className="truncate">
              {selected.length > 0
                ? `${selected.length} team${
                    selected.length > 1 ? "s" : ""
                  } selected`
                : "Choose from your teams…"}
            </span>
            <ChevronDownIcon className="ml-2 h-4 w-4 shrink-0" />
          </Button>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-full p-0">
          <Command>
            <CommandInput
              placeholder="Search teams..."
              value={query}
              onValueChange={setQuery}
            />

            <CommandList>
              <CommandEmpty>No teams found.</CommandEmpty>

              <CommandGroup heading="Available Teams">
                {filtered.map((team) => {
                  const isSelected = selected.some(
                    (t) => t.USER_TEAM_NAME === team.USER_TEAM_NAME
                  );
                  return (
                    <CommandItem
                      key={team.USER_TEAM_NAME}
                      onSelect={() => {
                        if (isSelected) {
                          onChange(
                            selected.filter(
                              (t) => t.USER_TEAM_NAME !== team.USER_TEAM_NAME
                            )
                          );
                        } else {
                          onChange([...selected, team]);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      <div
                        className={cn(
                          "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "opacity-50 [&_svg]:invisible"
                        )}
                      >
                        <CheckIcon className="h-4 w-4" />
                      </div>
                      <span>{team.USER_TEAM_NAME}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Selected teams display */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 p-2 border rounded-md bg-muted/50">
          {selected.map((team) => (
            <Badge
              key={team.USER_TEAM_NAME}
              variant="secondary"
              className="flex items-center gap-1"
            >
              {team.USER_TEAM_NAME}
              <button
                type="button"
                onClick={() => removeTeam(team)}
                className="ml-1 hover:bg-destructive hover:text-destructive-foreground rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
