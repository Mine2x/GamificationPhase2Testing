import React from "react";
import { getRequiredSession } from "@/lib/session";
import MarketplaceClient from "./MarketplaceClient";
import { URL, getSystemConstants } from "@/lib/constants";

export default async function MarketplacePage() {
  const session = await getRequiredSession();
  const email = session.user?.email || "anonymous@hellmann.com";
  const name = session.user?.name || "Anonymous";

  const constants = await getSystemConstants();

  // filenames for marketplace background assets
  let filenames: { [key: string]: any } = {
    'pendant': constants.MARKETPLACE_PENDANT_ASSET_FILENAME.value,
    'marketStall': constants.MARKETPLACE_MARKET_STALL_ASSET_FILENAME.value,
    'redeem': constants.MARKETPLACE_REDEEM_ASSET_FILENAME.value,
  };

  const userinfo = {email: email, name: name};

  return <MarketplaceClient userinfo={userinfo}  filenames={filenames}/>;
}