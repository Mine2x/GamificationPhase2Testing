"use client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { CircleDot, Circle } from "lucide-react";
import { DropdownFilterProps } from "../../app/ideaboard/types";

export default function FilterDropdown({
  filterField,
  setFilterField,
  boardType,
}: DropdownFilterProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Filter</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start">
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => setFilterField("likecount")}>
          <span className="flex items-center gap-2">
            {filterField === "likecount" ? <CircleDot /> : <Circle />}
            <span className={filterField === "likecount" ? "font-bold" : ""}>
              Like Count
            </span>
          </span>
        </DropdownMenuItem>
        {boardType == "ideaboard" ? (
          <DropdownMenuItem onClick={() => setFilterField("ideacount")}>
            <span className="flex items-center gap-2">
              {filterField === "ideacount" ? <CircleDot /> : <Circle />}
              <span className={filterField === "ideacount" ? "font-bold" : ""}>
                Idea Count
              </span>
            </span>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onClick={() => setFilterField("kudoscount")}>
            <span className="flex items-center gap-2">
              {filterField === "kudoscount" ? <CircleDot /> : <Circle />}
              <span className={filterField === "kudoscount" ? "font-bold" : ""}>
                Kudos Count
              </span>
            </span>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
