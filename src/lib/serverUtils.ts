// NONE OF THE FUNCTIONS ARE TO BE IMPORTED IN ANY CLIENT COMPONENTS!

import { hash } from "bcrypt";
import { getSystemConstants, URL } from "./constants";
import { GameKeys } from "@/types/gameKey";
import { cookies } from "next/headers";
import { cache } from "react";

export async function getAuthHeaders() {
  const cookieStore = await cookies();
  return { cookie: cookieStore.toString() };
}

export const saltPassword = (email: string, password: string) => {
  return `${email}:${password}`;
};

export async function saltAndHashPassword(email: string, password: string) {
  const constants = await getSystemConstants();

  return await hash(
    saltPassword(email, password),
    Number(constants.BCRYPT_HASHING_SALT_CONSTANT.value)
  );
}

export const getGameKeys = cache(
  async (forceRevalidate: boolean = false): Promise<GameKeys> => {
    console.log("--- FETCHING GAME KEYS ---");

    const resp = await fetch(`${URL}/api/snowflake/keys`, {
      headers: await getAuthHeaders(),
      next: {
        tags: ["game-keys"],
        revalidate: forceRevalidate ? 0 : 3600,
      },
    });
    const {
      success,
      error,
      data,
    }: { success: boolean; error?: string; data: GameKeys } = await resp.json();

    if (!success) {
      throw new Error(`Failed to fetch game keys: ${error}`);
    }

    return data;
  }
);
