"use client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { CircleDot, Circle } from "lucide-react";
import { DropdownSortProps } from "../../app/ideaboard/types";

export default function SortDropdown({
  sortField,
  setSortField,
  sortDirection,
  setSortDirection,
}: DropdownSortProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Sorting</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Sort By</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent>
              <DropdownMenuItem onClick={() => setSortField("created")}>
                <span className="flex items-center gap-2">
                  {sortField === "created" ? <CircleDot /> : <Circle />}
                  <span className={sortField === "created" ? "font-bold" : ""}>
                    Created Date
                  </span>
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortField("modified")}>
                <span className="flex items-center gap-2">
                  {sortField === "modified" ? <CircleDot /> : <Circle />}
                  <span className={sortField === "modified" ? "font-bold" : ""}>
                    Modified Date
                  </span>
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortField("like")}>
                <span className="flex items-center gap-2">
                  {sortField === "like" ? <CircleDot /> : <Circle />}
                  <span className={sortField === "like" ? "font-bold" : ""}>
                    Like Count
                  </span>
                </span>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => setSortDirection("asc")}>
          <span className="flex items-center gap-2">
            {sortDirection === "asc" ? <CircleDot /> : <Circle />}
            <span className={sortDirection === "asc" ? "font-bold" : ""}>
              Ascending
            </span>
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setSortDirection("desc")}>
          <span className="flex items-center gap-2">
            {sortDirection === "desc" ? <CircleDot /> : <Circle />}
            <span className={sortDirection === "desc" ? "font-bold" : ""}>
              Descending
            </span>
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
