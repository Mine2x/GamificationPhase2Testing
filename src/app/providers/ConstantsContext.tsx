"use client";

import { Constants } from "@/types/constant";
import { createContext, useContext } from "react";

export const ConstantsContext = createContext<Constants | null>(null);

export function useConstants() {
  const ctx = useContext(ConstantsContext);
  if (!ctx) throw new Error("useConstants must be inside ConstantsProvider");
  return ctx;
}
