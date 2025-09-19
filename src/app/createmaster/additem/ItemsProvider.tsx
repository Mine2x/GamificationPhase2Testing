"use client";

import { createContext, useContext } from "react";
import { GroupedItem } from "./types";

const ItemContext = createContext<{ items: Record<string, GroupedItem> }>({
  items: {},
});

export function useItems() {
  return useContext(ItemContext);
}

export function ItemsProvider({
  children,
  items,
}: {
  children: React.ReactNode;
  items: Record<string, GroupedItem>;
}) {
  return (
    <ItemContext.Provider value={{ items }}>{children}</ItemContext.Provider>
  );
}
