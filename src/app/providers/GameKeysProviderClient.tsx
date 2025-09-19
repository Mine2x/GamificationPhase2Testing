"use client";

import { GameKeys } from "@/types/gameKey";
import React, { createContext } from "react";

const GameKeyContext = createContext<GameKeys | null>(null);

export function GameKeysProviderClient({
  gameKeys,
  children,
}: {
  gameKeys: GameKeys;
  children: React.ReactNode;
}) {
  return (
    <GameKeyContext.Provider value={gameKeys}>
      {children}
    </GameKeyContext.Provider>
  );
}

export function useGameKeys() {
  const ctx = React.useContext(GameKeyContext);
  if (!ctx)
    throw new Error("useGameKeys must be inside GameKeysProviderClient");
  return ctx;
}
