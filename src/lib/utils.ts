import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Session } from "next-auth";
import { Constants } from "@/types/constant";
import { Item } from "@/types/item";
import { GroupedItem } from "@/app/createmaster/additem/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ========
// FOR ITEMS
// ========
export function groupItems(items: Item[]): Record<string, GroupedItem> {
  return items.reduce((acc: Record<string, GroupedItem>, item: Item) => {
    if (!acc[item.ITEM_NAME]) {
      acc[item.ITEM_NAME] = {
        ITEM_NAME: item.ITEM_NAME,
        ITEM_DESCRIPTION: item.ITEM_DESCRIPTION,
        ITEM_TYPE: item.ITEM_TYPE,
        ITEM_FILENAME: item.ITEM_FILENAME,
        ITEM_IS_ACTIVE: item.ITEM_IS_ACTIVE,
        RECORDS: [],
      };
    }

    acc[item.ITEM_NAME].RECORDS.push({
      ITEM_ID: item.ITEM_ID,
      ITEM_MARKET_ITEM_NAME: item.ITEM_MARKET_ITEM_NAME,
      ITEM_MARKET_VALUE: item.ITEM_MARKET_VALUE,
      ITEM_LAST_MODIFIED_DATE: item.ITEM_LAST_MODIFIED_DATE,
      ITEM_LAST_MODIFIED_BY: item.ITEM_LAST_MODIFIED_BY,
    });

    return acc;
  }, {});
}

// ========
// FOR SYSTEM INDICATOR
// ========
/**
 * Sets a value in localStorage with an expiry time.
 * @param key - The key under which the value is stored.
 * @param value - The value to store.
 * @param ttl - Time to live in milliseconds.
 */
export function setItemWithExpiry(key: any, value: any, ttl: number): void {
  const now = new Date();
  const item = {
    value: value,
    localStorageExpiry: now.getTime() + ttl,
  };
  localStorage.setItem(key, JSON.stringify(item));
}

/**
 * Gets a value from localStorage, returns null if expired
 * @param key - The key under which the value is stored.
 * @returns The stored value or null if expired.
 */
export function getItemWithExpiry(key: any): any {
  const itemStr = localStorage.getItem(key);
  if (!itemStr) {
    return null;
  }

  const item = JSON.parse(itemStr);
  const now = new Date();

  // If item has no expiry date, return value
  if (!item.localStorageExpiry || now.getTime() <= item.localStorageExpiry) {
    return item.value;
  }

  localStorage.removeItem(key);
  return null;
}

// ========
// FOR GAMES PROBABILITY WEIGHTED SELECTION
// ========
export function pickWeightedRandom(cumulativeWeights: number[]): number {
  var random = Math.random() * cumulativeWeights[cumulativeWeights.length - 1];

  for (let i = 0; i < cumulativeWeights.length; i++)
    if (cumulativeWeights[i] > random) {
      return i;
    }

  return cumulativeWeights.length - 1; // fallback value
}

// ========
// CLIENT SIDE PASSWORD VALIDATION
// ========
export const validatePassword = (password: string, confirm: string) => {
  const validationErrors = [];

  if (password !== confirm) {
    validationErrors.push("Passwords do not match");
    return validationErrors;
  }

  if (password.length < 8) {
    validationErrors.push("Password must be at least 8 characters long");
  }

  if (!/(?=.*[a-z])/.test(password)) {
    validationErrors.push(
      "Password must contain at least one lowercase letter"
    );
  }
  if (!/(?=.*[A-Z])/.test(password)) {
    validationErrors.push(
      "Password must contain at least one uppercase letter"
    );
  }
  if (!/(?=.*\d)/.test(password)) {
    validationErrors.push("Password must contain at least one number");
  }

  return validationErrors;
};

// ========
// FOR LEADERBOARD
// ========
type RawRow = Record<string, any>;
export type Entry = {
  user: string;
  userId: string;
  avatar: string;
  display: string;
  displayUnit: string;
  count: number;
  rank: number;
  team: string;
};

export type Organized = Record<string, Record<string, LeaderboardPair>>;

export type LeaderboardPair = {
  displayName: string;
  entries: Entry[];
};

export function organizeLeaderboardData(
  constants: Constants,
  raw: RawRow[],
  session: Session
): {
  setMonths: Set<string>;
  setLeaderboardNames: Set<string>;
  setTeams: Set<string>;
  data: Organized;
} {
  const data: Organized = {};
  const setMonths: Set<string> = new Set();
  const setLeaderboardNames: Set<string> = new Set();
  const setTeams: Set<string> = new Set();

  // bucket ALL data into data[month][category] = Entry[]
  for (const row of raw) {
    const month = row.LEADERBOARDYEARMONTH;
    if (!month) continue;

    // ensure container
    if (!data[month]) {
      data[month] = {};
    }

    // find all the index suffixes by scanning the keys
    // e.g. LEADERBOARDNAME_01 -> idx = '01'
    for (const key of Object.keys(row)) {
      const m = key.match(/^LEADERBOARDTYPE_(\d+)$/);
      if (!m) continue;
      const idx = m[1]; // '01', '02', etc.
      const category = row[key]; // Leaderboard type e.g. "01_NO_OF_SHIPMENT_EXPORT"
      if (!category) continue;

      // find the correct display name and units
      const displayNameKey = `LEADERBOARDNAME_${idx}`;
      const displayName = row[displayNameKey];
      const displayUnitKey = `LEADERBOARDUNIT_${idx}`;
      const displayUnit: string = row[displayUnitKey] || "";

      // build the entry
      const userKey = `LEADERBOARDUSER_${idx}`;
      const userIdKey = `LEADERBOARDUSERID_${idx}`;
      const avatarKey = `LEADERBOARDAVATAR_${idx}`;
      const countKey = `LEADERBOARDCOUNT_${idx}`;
      const rankKey = `LEADERBOARDRANK_${idx}`;
      const teamKey = `LEADERBOARDTEAMNAME_${idx}`;
      const user = row[userKey];
      const userId = row[userIdKey];
      const avatar = row[avatarKey];
      const count = Number(row[countKey]);
      const rank = row[rankKey];
      const team = row[teamKey];
      const display = `${count}${displayUnit}`;
      if (user == null) continue;

      // ensure category bucket
      if (!data[month][category]) {
        data[month][category] = { displayName: displayName, entries: [] };
      }

      data[month][category].entries.push({
        user,
        userId,
        avatar,
        display,
        displayUnit,
        count,
        rank,
        team,
      });
    }
  }

  // filter by role
  const role = session.user.role;
  if (role === constants.ROLE_MAP_SYSTEM_ADMIN.value) {
    // no filtering at all
    for (const month of Object.keys(data)) {
      setMonths.add(month);
      for (const category of Object.keys(data[month])) {
        setLeaderboardNames.add(category);
        for (const e of data[month][category].entries) {
          setTeams.add(e.team);
        }
      }
    }
  } else {
    // only keep entries whose team is in session.user.teams
    const userTeams = new Set(
      (session.user.teams || []).map((t: any) => t.USER_TEAM_NAME)
    );

    for (const month of Object.keys(data)) {
      for (const category of Object.keys(data[month])) {
        data[month][category].entries = data[month][category].entries.filter(
          (entry) => userTeams.has(entry.team)
        );
      }
      // if after filtering there's nothing left in _any_ category, drop that month
      const empty = Object.values(data[month]).every(
        (list) => list.entries.length === 0
      );

      if (empty) {
        delete data[month];
      } else {
        setMonths.add(month);
        for (const category of Object.keys(data[month])) {
          setLeaderboardNames.add(category);
          for (const e of data[month][category].entries) {
            setTeams.add(e.team);
          }
        }
      }
    }
  }

  // final pass: sort each list by rank
  for (const categories of Object.values(data)) {
    for (const list of Object.values(categories)) {
      list.entries.sort((a, b) => a.rank - b.rank);
    }
  }

  return { setMonths, setLeaderboardNames, setTeams, data };
}
