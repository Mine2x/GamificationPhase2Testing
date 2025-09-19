"use client";

import IdeaDataCard from "./IdeaDataCard";
import { mappedIdeaCat, IdeaViewProps } from "./types";
import { useQuery } from "@tanstack/react-query";
import {
  getIdeaCategoryData,
  getIdeaData,
  getIdeaLikeData,
} from "./Ideafetchers";
import { CategoryMap } from "@/components/StyleMap";
import { IdeaLogo } from "./IdeaLogo";
import BackHomeButton from "@/components/backhomebutton";

export function IdeaView({
  session,
  ideadata,
  ideacatdata,
  idealikedata,
  userinfo,
  constants,
}: IdeaViewProps) {
  const { data: hydratedIdeas } = useQuery({
    queryKey: ["ideaData"],
    queryFn: getIdeaData,
    initialData: ideadata,
    staleTime: 5 * 60 * 1000,
  });

  const { data: hydratedIdeaCats } = useQuery({
    queryKey: ["ideaCategories"],
    queryFn: getIdeaCategoryData,
    initialData: ideacatdata,
    staleTime: 5 * 60 * 1000,
  });

  const { data: hydratedIdeaLikes } = useQuery({
    queryKey: ["ideaLikes"],
    queryFn: getIdeaLikeData,
    initialData: idealikedata,
    staleTime: 5 * 60 * 1000,
  });

  // map out user like list to only include the names
  const userIdeaLikeList = hydratedIdeaLikes
    .filter(
      (item: { IDEABOARD_LIKE_BY: any }) =>
        item.IDEABOARD_LIKE_BY === userinfo.username
    )
    .map((item: { IDEABOARD_NAME: any }) => item.IDEABOARD_NAME);

  // map out like list to include ideaboard name and liked by user
  const ideaLikeList = hydratedIdeaLikes.map(
    (item: { IDEABOARD_NAME: any; IDEABOARD_LIKE_BY: any }) => ({
      IDEABOARD_NAME: item.IDEABOARD_NAME,
      IDEABOARD_LIKE_BY: item.IDEABOARD_LIKE_BY,
    })
  );

  const validIdeaCatData: any[] = hydratedIdeaCats.filter(
    (item: { CATEGORY_IS_ACTIVE: boolean }) => {
      return item.CATEGORY_IS_ACTIVE;
    }
  );

  const mappedIdeaCat: mappedIdeaCat[] = hydratedIdeaCats.flatMap(
    (item: {
      CATEGORY_NAME: string;
      CATEGORY_DESCRIPTION: string;
      CATEGORY_ICON: string;
      CATEGORY_COLOR: string;
    }) => [
      CategoryMap(
        item.CATEGORY_NAME,
        item.CATEGORY_DESCRIPTION,
        item.CATEGORY_ICON,
        item.CATEGORY_COLOR
      ),
    ]
  );

  // create new idea list mapping category to hydrated idea cats
  const ideaList = hydratedIdeas.map((item: any) => ({
    ...item,
    IDEABOARD_CATEGORY: mappedIdeaCat.find(
      (row) => row.name === item.IDEABOARD_CATEGORY
    ),
  }));

  const mappedValidIdeaCat: mappedIdeaCat[] = validIdeaCatData.flatMap(
    (item) => [
      CategoryMap(
        item.CATEGORY_NAME,
        item.CATEGORY_DESCRIPTION,
        item.CATEGORY_ICON,
        item.CATEGORY_COLOR
      ),
    ]
  );

  return (
    <div className="p-6">
      <div className="flex gap-x-32">
        <div>
          <div className="flex items-center mb-4">
            <BackHomeButton />
          </div>
          <h1 className="text-2xl font-bold mb-2">
            Welcome to IdeaBoard, {session?.user?.name || "Anonymous"}!
          </h1>
          <p className="mb-6">
            Here you can view and manage your ideas. Use the table below to
            explore the details.
          </p>
        </div>
        {/* conditionally rendered logo based on tab state */}
        <IdeaLogo />
      </div>
      <div className="flex w-full flex-col gap-6">
        <IdeaDataCard
          ideadata={ideaList}
          ideacatdata={mappedIdeaCat}
          validideacatdata={mappedValidIdeaCat}
          useridealikedata={userIdeaLikeList}
          idealikedata={ideaLikeList}
          userinfo={userinfo}
          constants={constants}
        />
      </div>
    </div>
  );
}
