import { getRequiredSession } from "@/lib/session";
import { cookies } from "next/headers";
import { UserInfo } from "@/types/user";
import { IdeaData } from "./types";
import {
  getIdeaCategoryDataServer,
  getIdeaDataServer,
  getIdeaLikeDataServer,
  getUserDataServer,
} from "./Ideafetchers";
import { getSystemConstants } from "@/lib/constants";
import { IdeaView } from "./IdeaView";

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
  const ideaData: IdeaData[] = await getIdeaDataServer(cookieHeaders);
  const ideaCatData: any[] = await getIdeaCategoryDataServer(cookieHeaders);
  const ideaLikeListData = await getIdeaLikeDataServer(cookieHeaders);

  userInfo.username = username;
  userInfo.useremail = useremail;
  userInfo.useravatar = userData.AVATAR_FILENAME;

  return (
    <IdeaView
      session={session}
      ideadata={ideaData}
      ideacatdata={ideaCatData}
      idealikedata={ideaLikeListData}
      userinfo={userInfo}
      constants={constants}
    />
  );
}
