import React from "react";
import { getServerSession } from "next-auth";
import SessionProviderClient from "./SessionProviderClient";
import { authOptions } from "@/lib/authOptions";
import ConstantsProviderClient from "./ConstantsProviderClient";
import { getSystemConstants } from "@/lib/constants";
import { getGameKeys } from "@/lib/serverUtils";
import { GameKeysProviderClient } from "./GameKeysProviderClient";
import { QueryClientProviderClient } from "./QueryClientProvider";

export default async function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const constants = await getSystemConstants();
  const gameKeys = await getGameKeys();

  return (
    <SessionProviderClient session={session}>
      <ConstantsProviderClient value={constants}>
        <GameKeysProviderClient gameKeys={gameKeys}>
          <QueryClientProviderClient>{children}</QueryClientProviderClient>
        </GameKeysProviderClient>
      </ConstantsProviderClient>
    </SessionProviderClient>
  );
}
