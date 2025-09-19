"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import React, { useState } from "react";

function SearchUsersComponent({
  searchTerm,
  setSearchTermAction,
}: {
  searchTerm: string;
  setSearchTermAction: (term: string) => void;
}) {
  return (
    <div className="flex items-center space-x-2">
      <Search className="h-4 w-4 text-[var(--muted-foreground)]" />
      <Input
        placeholder="Search users..."
        value={searchTerm}
        onChange={(e) => setSearchTermAction(e.target.value)}
        className="text-[var(--muted-foreground)] border border-[var(--muted-foreground)] placeholder:text-[var(--muted-foreground)] w-64"
      />
    </div>
  );
}

export default SearchUsersComponent;
