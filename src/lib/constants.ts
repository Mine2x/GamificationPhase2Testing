import { AllowedType, Constants } from "@/types/constant";
import { cache } from "react";

let URL: string = process.env.NEXT_PUBLIC_URL || "";
let NEXTAUTH_URL: string = process.env.NEXTAUTH_URL || "";
let ENV: string = process.env.NEXT_PUBLIC_APP_ENV || "";

// Fallback values for constants
const fallbackDescription = "This is a constant";
const fallbackIsActive = true;
const fallbackProtected = true;
const fallbackLastModifiedDate = new Date(
  "1970-01-01T00:00:00.000Z"
).toISOString();
const fallbackLastModifiedBy = "SYSTEM";

// ==== CHANGE THIS TO ADD NEW FALLBACK CONSTANTS ====
const rawFallbackConstants: {
  [key: string]: { type: AllowedType; value: any };
} = {
  ROLE_MAP_USER: {
    type: "string",
    value: "01_USER",
  },
  ROLE_MAP_LOCAL_ADMIN: {
    type: "string",
    value: "02_LOCALADMIN",
  },
  ROLE_MAP_SYSTEM_ADMIN: {
    type: "string",
    value: "03_SYSTEM_ADMIN",
  },
  MAX_FAILED_LOGIN_ATTEMPTS: {
    type: "number",
    value: 5,
  },
  TREASURE_PRIZE_ITEM_NAME_01: {
    type: "string",
    value: "SYSTEM_COIN",
  },
  TREASURE_PRIZE_QUANTITY_01: {
    type: "number",
    value: 20,
  },
  TREASURE_PRIZE_DISPLAY_NAME_01: {
    type: "string",
    value: "20 Coins",
  },
  TREASURE_PRIZE_WEIGHTAGE_01: {
    type: "number",
    value: 5,
  },
  TREASURE_PRIZE_ITEM_NAME_02: {
    type: "string",
    value: "SYSTEM_COIN",
  },
  TREASURE_PRIZE_QUANTITY_02: {
    type: "number",
    value: 10,
  },
  TREASURE_PRIZE_DISPLAY_NAME_02: {
    type: "string",
    value: "10 Coins",
  },
  TREASURE_PRIZE_WEIGHTAGE_02: {
    type: "number",
    value: 10,
  },
  TREASURE_PRIZE_ITEM_NAME_03: {
    type: "string",
    value: "SYSTEM_COIN",
  },
  TREASURE_PRIZE_QUANTITY_03: {
    type: "number",
    value: 5,
  },
  TREASURE_PRIZE_DISPLAY_NAME_03: {
    type: "string",
    value: "5 Coins",
  },
  TREASURE_PRIZE_WEIGHTAGE_03: {
    type: "number",
    value: 20,
  },
  TREASURE_PRIZE_FILENAME_01: {
    type: "string",
    value: "SYSTEM_COIN.PNG",
  },
  TREASURE_PRIZE_FILENAME_02: {
    type: "string",
    value: "SYSTEM_COIN.PNG",
  },
  TREASURE_PRIZE_FILENAME_03: {
    type: "string",
    value: "SYSTEM_COIN.PNG",
  },
  PRIZE_GIVEN_IMPORT_THRESHOLD: {
    type: "number",
    value: 200,
  },
  PRIZE_GIVEN_EXPORT_THRESHOLD: {
    type: "number",
    value: 50,
  },
  TEST_DATE: {
    type: "date",
    value: "2025-07-11T16:00:00.000Z",
  },
  TEST_BOOLEAN: {
    type: "boolean",
    value: false,
  },
  SPIN_WHEEL_PRIZE_ITEM_TYPE_01: {
    type: "string",
    value: "KEY",
  },
  SPIN_WHEEL_PRIZE_ITEM_QUANTITY_01: {
    type: "number",
    value: 1,
  },
  SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_01: {
    type: "string",
    value: "KEY",
  },
  SPIN_WHEEL_PRIZE_ITEM_DB_NAME_01: {
    type: "string",
    value: "SPIN_KEY",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_01: {
    type: "string",
    value: "1 SPIN KEY",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_01: {
    type: "string",
    value: "You may spin again!",
  },
  SPIN_WHEEL_PRIZE_WEIGHT_01: {
    type: "number",
    value: 3,
  },
  SPIN_WHEEL_PRIZE_ITEM_TYPE_02: {
    type: "string",
    value: "EMPTY",
  },
  SPIN_WHEEL_PRIZE_ITEM_QUANTITY_02: {
    type: "number",
    value: 0,
  },
  SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_02: {
    type: "string",
    value: "EMPTY",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_02: {
    type: "string",
    value: "Better luck next time!",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_02: {
    type: "string",
    value: "You did not win anything",
  },
  SPIN_WHEEL_PRIZE_WEIGHT_02: {
    type: "number",
    value: 3,
  },
  SPIN_WHEEL_PRIZE_ITEM_TYPE_03: {
    type: "string",
    value: "5 SYSTEM COINS",
  },
  SPIN_WHEEL_PRIZE_ITEM_QUANTITY_03: {
    type: "number",
    value: 5,
  },
  SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_03: {
    type: "string",
    value: "5 COINS",
  },
  SPIN_WHEEL_PRIZE_ITEM_DB_NAME_03: {
    type: "string",
    value: "SYSTEM_COIN",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_03: {
    type: "string",
    value: "5 COINS",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_03: {
    type: "string",
    value: "5 coins will be added to your account",
  },
  SPIN_WHEEL_PRIZE_WEIGHT_03: {
    type: "number",
    value: 3,
  },
  SPIN_WHEEL_PRIZE_ITEM_TYPE_04: {
    type: "string",
    value: "10 SYSTEM COINS",
  },
  SPIN_WHEEL_PRIZE_ITEM_QUANTITY_04: {
    type: "number",
    value: 10,
  },
  SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_04: {
    type: "string",
    value: "10 COINS",
  },
  SPIN_WHEEL_PRIZE_ITEM_DB_NAME_04: {
    type: "string",
    value: "SYSTEM_COIN",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_04: {
    type: "string",
    value: "10 COINS",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_04: {
    type: "string",
    value: "10 coins will be added to your account",
  },
  SPIN_WHEEL_PRIZE_WEIGHT_04: {
    type: "number",
    value: 3,
  },
  SPIN_WHEEL_PRIZE_ITEM_TYPE_05: {
    type: "string",
    value: "2X COIN RUSH",
  },
  SPIN_WHEEL_PRIZE_ITEM_QUANTITY_05: {
    type: "number",
    value: 1,
  },
  SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_05: {
    type: "string",
    value: "2X COIN\\nRUSH",
  },
  SPIN_WHEEL_PRIZE_ITEM_DB_NAME_05: {
    type: "string",
    value: "SYSTEM_COIN_MULTIPLIER",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_05: {
    type: "string",
    value: "2X COIN RUSH",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_05: {
    type: "string",
    value: "All your coins earned this month will be doubled!",
  },
  SPIN_WHEEL_PRIZE_WEIGHT_05: {
    type: "number",
    value: 1,
  },
  SPIN_WHEEL_PRIZE_ITEM_TYPE_06: {
    type: "string",
    value: "3X MEGA BOOM",
  },
  SPIN_WHEEL_PRIZE_ITEM_QUANTITY_06: {
    type: "number",
    value: 2,
  },
  SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_06: {
    type: "string",
    value: "3X MEGA\\nBOOM",
  },
  SPIN_WHEEL_PRIZE_ITEM_DB_NAME_06: {
    type: "string",
    value: "SYSTEM_COIN_MULTIPLIER",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_06: {
    type: "string",
    value: "3X MEGA BOOM",
  },
  SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_06: {
    type: "string",
    value: "All your coins earned this month will be tripled!",
  },
  SPIN_WHEEL_PRIZE_WEIGHT_06: {
    type: "number",
    value: 1,
  },
  SMTP_HOST_NAME: {
    type: "string",
    value: "asia-relay-lb.hellmann.net",
  },
  SYSTEM_NOTIFICATION_STRING: {
    type: "string",
    value: "",
  },
  SYSTEM_NOTIFICATION_STRING_IS_ACTIVE: {
    type: "boolean",
    value: false,
  },
  MARKETPLACE_MARKET_STALL_ASSET_FILENAME: {
    type: "string",
    value: "MARKET_STALL.PNG",
  },
  MARKETPLACE_PENDANT_ASSET_FILENAME: {
    type: "string",
    value: "PENDANT.PNG",
  },
  MARKETPLACE_REDEEM_ASSET_FILENAME: {
    type: "string",
    value: "REDEEM.PNG",
  },
  MARKETPLACE_EMAIL_ADMIN_DEV: {
    type: "string",
    value:
      "rajoshi@hellmann.com,bkanit@hellmann.com,blim@hellmann.com,glow@hellmann.com,jaykim@hellmann.com,galam@hellmann.com,knpan@hellmann.com",
  },
  MARKETPLACE_EMAIL_ADMIN_PROD: {
    type: "string",
    value: "marco.daescher@hellmann.com,sasha.yan@hellmann.com",
  },
  SEND_PURCHASE_EMAIL_SUBJECT: {
    type: "string",
    value: "BIG WIN! ? redeemed ? Coins. Time to delivery the glory!",
  },
  SEND_PURCHASE_EMAIL_BODY: {
    type: "string",
    value: `<p>Hello Managers,</p>
  <p><strong>?</strong> has successfully redeemed coins for a prize in Gamification Market.</p>
  <p><strong>Redemption Details:</strong><br>
  - User: ?<br>
  - Coins Redeemed: ? coins<br>
  - Prize: ?</p>
  <p>Please process this request and arrange fulfillment. Thank you!</p>
  <p>Best regards,<br>4PL Gamification.</p>`,
  },
  WELCOME_MESSAGE: {
    type: "string",
    value: "Welcome to the APAC Gamification Platform!",
  },
  GLOBAL_BCC: {
    type: "string",
    value: "svc-asiarpa@hellmann.com",
  },
};

const fallbackConstants = Object.entries(rawFallbackConstants).reduce(
  (acc, [key, incomplete]) => {
    acc[key] = {
      type: incomplete.type,
      value: incomplete.value,
      description: fallbackDescription,
      isActive: fallbackIsActive,
      isFallback: true,
      protected: fallbackProtected,
      lastModifiedDate: fallbackLastModifiedDate,
      lastModifiedBy: fallbackLastModifiedBy,
    };
    return acc;
  },
  {} as Constants
);

const getSystemConstants = cache(
  async (forceRevalidate: boolean = false): Promise<Constants> => {
    try {
      console.log("--- FETCHING SYSTEM CONSTANTS ---");
      const resp = await fetch(`${URL}/api/constants`, {
        next: {
          tags: ["system-constants"],
          revalidate: forceRevalidate ? 0 : 3600,
        },
      });

      if (!resp.ok) {
        throw new Error(`HTTP error! status: ${resp.status}`);
      }

      const parsed = await resp.json();

      if (!parsed || typeof parsed !== "object") {
        throw new Error("Invalid response format");
      }

      const { success, data, error } = parsed;

      if (!success || !data) {
        throw new Error(`Failed to fetch system constants: ${error || "Unknown error"}`);
      }

      return { ...fallbackConstants, ...data };
    } catch (error) {
      console.error(
        "An error occurred while fetching system constants, using fallbacks:",
        error
      );
      return fallbackConstants;
    }
  }
);

export { getSystemConstants, URL, NEXTAUTH_URL, ENV };
