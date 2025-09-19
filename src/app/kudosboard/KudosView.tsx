"use client";

import KudoDataCard from "./KudosDataCard";
import { mappedKudosBadge, RawUser } from "./types";
import { useQuery } from "@tanstack/react-query";
import {
  getAllUsersData,
  getBadgesData,
  getKudoData,
  getKudoLikesData,
  getKudoTokenData,
} from "./Kudosfetchers";
import { BadgeMap } from "@/components/StyleMap";
import { KudosViewProps } from "./types";
import { KudoLogo } from "./KudosLogo";
import BackHomeButton from "@/components/backhomebutton";

export function KudosView({
  session,
  kudosdata,
  kudoslikedata,
  userinfo,
  allusersdata,
  allbadgesdata,
  kudostokens,
  constants,
}: KudosViewProps) {
  const { data: hydratedKudos } = useQuery({
    queryKey: ["kudosData"],
    queryFn: getKudoData,
    initialData: kudosdata,
    staleTime: 5 * 60 * 1000,
  });

  const { data: hydratedKudoBadges } = useQuery({
    queryKey: ["kudosBadges"],
    queryFn: getBadgesData,
    initialData: allbadgesdata,
    staleTime: 5 * 60 * 1000,
  });

  const { data: hydratedKudoLikes } = useQuery({
    queryKey: ["kudosLikes"],
    queryFn: getKudoLikesData,
    initialData: kudoslikedata,
    staleTime: 5 * 60 * 1000,
  });

  const { data: hydratedKudosToken } = useQuery({
    queryKey: ["kudosTokens"],
    queryFn: () => getKudoTokenData(userinfo.useremail),
    initialData: kudostokens,
    staleTime: 5 * 60 * 1000,
  });

  const { data: hydratedAllUsers } = useQuery({
    queryKey: ["allUsers"],
    queryFn: getAllUsersData,
    initialData: allusersdata,
    staleTime: 5 * 60 * 1000,
  });

  const userKudosLikeList = hydratedKudoLikes
    .filter(
      (item: { KUDOBOARD_LIKE_BY: any }) =>
        item.KUDOBOARD_LIKE_BY === userinfo.username
    )
    .map((item: { KUDOBOARD_NAME: any }) => item.KUDOBOARD_NAME);
  // map out like list to include ideaboard name and liked by user
  const kudosLikeList = hydratedKudoLikes.map(
    (item: { KUDOBOARD_NAME: any; KUDOBOARD_LIKE_BY: any }) => ({
      KUDOBOARD_NAME: item.KUDOBOARD_NAME,
      KUDOBOARD_LIKE_BY: item.KUDOBOARD_LIKE_BY,
    })
  );

  // get valid kudos badge list
  const validBadgesData: any[] = hydratedKudoBadges.filter((item: any) => {
    return item.BADGE_IS_ACTIVE;
  });

  // map kudos badge to badge styling
  const mappedKudoBadges: mappedKudosBadge[] = hydratedKudoBadges.flatMap(
    (item: any) => [
      BadgeMap(
        item.KUDOS_BADGE_NAME,
        item.KUDOS_BADGE_DESCRIPTION,
        item.KUDOS_BADGE_COLOR
      ),
    ]
  );

  // create new kudos list mapping badges to hydrated kudos badges
  const kudosList = hydratedKudos.map((item: any) => ({
    ...item,
    KUDOBOARD_BADGES: mappedKudoBadges.filter((row) =>
      item.KUDOBOARD_BADGES?.includes(row.name)
    ),
  }));

  const mappedValidKudoBadges: mappedKudosBadge[] = validBadgesData.flatMap(
    (item: any) => [
      BadgeMap(
        item.KUDOS_BADGE_NAME,
        item.KUDOS_BADGE_DESCRIPTION,
        item.KUDOS_BADGE_COLOR
      ),
    ]
  );

  const allUsersData = (hydratedAllUsers || [])
    .map((user: RawUser) => ({
      username: user.USER_SHORT_DESCRIPTION,
      useremail: user.USER_NAME,
      useravatar: user.AVATAR_FILENAME,
      userislocked: user.USER_IS_LOCKED,
    }))
    .sort((a: { username: string }, b: { username: any }) =>
      a.username.localeCompare(b.username)
    );

  return (
    <div className="p-6">
      <div className="flex gap-x-32">
        <div>
          <div className="flex items-center mb-4">
            <BackHomeButton />
          </div>
          <h1 className="text-2xl font-bold mb-2">
            Welcome to KudosBoard, {session?.user?.name || "Anonymous"}!
          </h1>
          <p className="mb-6">
            Here you can view and manage your kudos. Use the table below to
            explore the details.
          </p>
        </div>
        {/* conditionally rendered logo based on tab state */}
        <KudoLogo />
      </div>
      <div className="flex w-full flex-col gap-6">
        <KudoDataCard
          kudosdata={kudosList}
          userinfo={userinfo}
          allusersdata={allUsersData}
          allbadgesdata={mappedKudoBadges}
          validbadgesdata={mappedValidKudoBadges}
          kudostokens={hydratedKudosToken}
          userkudoslikedata={userKudosLikeList}
          kudoslikedata={kudosLikeList}
          constants={constants}
        />
      </div>
    </div>
  );
}
