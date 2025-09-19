import React, { JSX } from "react";
import { Frown } from "lucide-react";
import { getSystemConstants } from "@/lib/constants";

/**
 * Build slice icons with fields in constants
 */
export async function buildSliceIcons(): Promise<Record<string, JSX.Element>> {
  const constants = await getSystemConstants();

  return {
    "10 SYSTEM COINS": (
      <img
        src={`/api/assets/${constants.SPIN_WHEEL_PRIZE_IMG_01.value}?dir=items`}
        width={48}
        height={36}
      />
    ),
    "5 SYSTEM COINS": (
      <img
        src={`/api/assets/${constants.SPIN_WHEEL_PRIZE_IMG_02.value}?dir=items`}
        width={48}
        height={36}
      />
    ),
    KEY: (
      <img
        src={`/api/assets/${constants.SPIN_WHEEL_PRIZE_IMG_03.value}?dir=items`}
        width={48}
        height={36}
      />
    ),
    EMPTY: (
      <img
        src={`/api/assets/${constants.SPIN_WHEEL_PRIZE_IMG_06.value}?dir=items`}
        width={48}
        height={36}
      />
    ),
    "2X COIN RUSH": (
      <img
        src={`/api/assets/${constants.SPIN_WHEEL_PRIZE_IMG_04.value}?dir=items`}
        width={48}
        height={36}
      />
    ),
    "3X MEGA BOOM": (
      <img
        src={`/api/assets/${constants.SPIN_WHEEL_PRIZE_IMG_05.value}?dir=items`}
        width={48}
        height={36}
      />
    ),
  };
}
