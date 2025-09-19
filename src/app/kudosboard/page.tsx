import { getRequiredSession } from "@/lib/session";
import { cookies } from "next/headers";
import { UserInfo } from "@/types/user";
import { KudosData, KudosTokenData } from "./types";
import {
  getAllUsersDataServer,
  getBadgesDataServer,
  getKudoDataServer,
  getKudoLikesDataServer,
  getKudoTokenDataServer,
  getUserDataServer,
} from "./Kudosfetchers";
import { getSystemConstants } from "@/lib/constants";
import { KudosView } from "./KudosView";

export default async function IdeaBoardPage() {
  const session = await getRequiredSession();
  const username = session.user?.name || "Anonymous";
  const useremail = session.user?.email || "anonymous@hellmann.com";

  const cookieStore = await cookies();
  const cookieHeaders = {
    cookie: cookieStore.toString(),
    "Content-Type": "application/json",
  };

  let userInfo: UserInfo = { useravatar: "", username: "", useremail: "", userislocked: false };
  const constants = await getSystemConstants();
  const userData = await getUserDataServer(cookieHeaders, useremail);
  const kudosData: KudosData[] = await getKudoDataServer(cookieHeaders);
  const allUsersData: UserInfo[] = await getAllUsersDataServer(cookieHeaders);
  const allBadgesData: any[] = await getBadgesDataServer(cookieHeaders);
  const kudosTokensData: KudosTokenData = await getKudoTokenDataServer(
    cookieHeaders,
    useremail
  );
  const kudosLikeListData = await getKudoLikesDataServer(cookieHeaders);

  userInfo.username = username;
  userInfo.useremail = useremail;
  userInfo.useravatar = userData.AVATAR_FILENAME;

  return (
    <KudosView
      session={session}
      kudosdata={kudosData}
      kudoslikedata={kudosLikeListData}
      userinfo={userInfo}
      allusersdata={allUsersData}
      allbadgesdata={allBadgesData}
      kudostokens={kudosTokensData}
      constants={constants}
    />
  );
}
