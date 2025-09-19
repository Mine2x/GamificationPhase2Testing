"use client";

import * as React from "react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { User } from "lucide-react";
import { AddKudoDialog } from "./AddKudosDialog";
import ViewKudosDialog from "./ViewKudosDialog";
import SortDropdown from "@/components/ideakudocomponents/IdeaKudoSortDropdown";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Heart } from "lucide-react";
import { formatDateFromSfToSf } from "@/components/SnowflakeDateFormatter";
import { debounce } from "lodash";
import { URL } from "@/lib/constants";
import { KudosData, KudosDataCardProps } from "./types";
import { Button } from "@/components/ui/button";
import KudosLeaderboard from "./KudosLeaderBoard";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import ServerImage from "@/components/ServerImage";

export default function KudoDataCard({
  kudosdata,
  userinfo,
  allusersdata,
  allbadgesdata,
  validbadgesdata,
  kudostokens,
  userkudoslikedata,
  kudoslikedata,
  constants,
}: KudosDataCardProps) {
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [tab, setTab] = useState<"kudosboard" | "kudosleaderboard">(
    "kudosboard"
  );

  const [allKudos, setAllKudos] = useState<Record<string, KudosData[]>>({});
  const [likeStatus, setLikeStatus] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [likedBy, setLikedBy] = useState<Record<string, Set<string>>>({});

  const [sortField, setSortField] = React.useState("created");
  const [sortDirection, setSortDirection] = React.useState("desc");
  const queryClient = useQueryClient();

  React.useEffect(() => {
    const initialStatus: Record<string, boolean> = {};
    const initialKudos: Record<string, KudosData[]> = {};
    const initialCounts: Record<string, number> = {};
    const initialLikedBy: Record<string, Set<string>> = {};
    // const initialComments: Record<string, any[]> = {};

    kudosdata.forEach((item) => {
      initialStatus[item.KUDOBOARD_NAME] = userkudoslikedata.includes(
        item.KUDOBOARD_NAME
      );
      initialCounts[item.KUDOBOARD_NAME] = item.KUDOBOARD_LIKE_COUNT;
      // use sets as kudosboard names are unique
      initialLikedBy[item.KUDOBOARD_NAME] = new Set();
    });

    // iterate through like list to populate initialLikedBy
    kudoslikedata.forEach((item) => {
      initialLikedBy[item.KUDOBOARD_NAME]?.add(item.KUDOBOARD_LIKE_BY);
    });

    // initialise kudos state
    kudosdata.forEach((item) => {
      initialKudos[item.KUDOBOARD_NAME] = [item];
    });

    setLikeStatus(initialStatus);
    setLikeCounts(initialCounts);
    setLikedBy(initialLikedBy);
    setAllKudos(initialKudos);
    // setComments(initialComments);
  }, [kudosdata, userkudoslikedata, kudoslikedata]);

  const handleRemoveLikeMutation = useMutation({
    mutationFn: async (kudosboarditem: any) => {
      const name = kudosboarditem.KUDOBOARD_NAME;
      try {
        const formattedLastModifiedDate = await formatDateFromSfToSf(
          kudosboarditem.LAST_MODIFIED_DATE
        );
        const kudosboard_detail_res = await fetch(
          `${URL}/api/snowflake/ideaboard?type=removekudoslike`,
          {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              SqlData: [
                {
                  KudoBoard_Name: kudosboarditem.KUDOBOARD_NAME,
                  KudoBoard_Like_By: userinfo.useremail,
                  Last_Modified_Date: formattedLastModifiedDate,
                },
              ],
            }),
          }
        );
        const formattedCreatedDate = await formatDateFromSfToSf(
          kudosboarditem.KUDOBOARD_CREATED_DATE
        );
        const kudosboard_info_res = await fetch(
          `${URL}/api/snowflake/ideaboard?type=editkudos`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              SqlData: [
                {
                  KudoBoard_Name: kudosboarditem.KUDOBOARD_NAME,
                  KudoBoard_Created_Date: formattedCreatedDate,
                  KudoBoard_Created_By: kudosboarditem.KUDOBOARD_CREATED_BY,
                  KudoBoard_Recipient: kudosboarditem.KUDOBOARD_RECIPIENT,
                  KudoBoard_Content: kudosboarditem.KUDOBOARD_CONTENT,
                  Last_Modified_By: userinfo.useremail,
                  Last_Modified_Date: formattedLastModifiedDate,
                },
              ],
            }),
          }
        );

        if (!kudosboard_detail_res.ok || !kudosboard_info_res.ok) {
          throw new Error("Failed to update like count");
        }
      } catch (error) {
        console.error("Error updating like count:", error);
        // rollback state changes if error occurs
        setLikeStatus((prev) => ({
          ...prev,
          [name]: false, // reset like status to false
        }));
        setLikeCounts((prev) => ({
          ...prev,
          [name]: (prev[name] ?? 0) - 1, // decrement like count
        }));
        setLikedBy((prev) => ({
          ...prev,
          [name]: new Set(
            prev[name]
              ? [...prev[name], userinfo.username]
              : [userinfo.username]
          ),
        }));
        setAllKudos((prev) => {
          const kudos = prev[name]?.[0];
          if (!kudos) return prev;
          const updated = {
            ...kudos,
            KUDOBOARD_LIKE_COUNT: (kudos.KUDOBOARD_LIKE_COUNT ?? 0) + 1,
          };
          return { ...prev, [name]: [updated] };
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kudosLikes"] });
      queryClient.invalidateQueries({ queryKey: ["kudosData"] });
    },
  });

  const handleAddLikeMutation = useMutation({
    mutationFn: async (kudosboarditem: any) => {
      const name = kudosboarditem.KUDOBOARD_NAME;

      try {
        const kudosboard_detail_res = await fetch(
          `${URL}/api/snowflake/ideaboard?type=addkudoslike`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              SqlData: [
                {
                  KudoBoard_Name: name,
                  KudoBoard_Like_By: userinfo.useremail,
                  Last_Modified_By: userinfo.useremail,
                },
              ],
            }),
          }
        );
        const formattedLastModifiedDate = await formatDateFromSfToSf(
          kudosboarditem.LAST_MODIFIED_DATE
        );
        const formattedCreatedDate = await formatDateFromSfToSf(
          kudosboarditem.KUDOBOARD_CREATED_DATE
        );
        const kudosboard_info_res = await fetch(
          `${URL}/api/snowflake/ideaboard?type=editkudos`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              SqlData: [
                {
                  KudoBoard_Name: name,
                  KudoBoard_Created_Date: formattedCreatedDate,
                  KudoBoard_Created_By: kudosboarditem.KUDOBOARD_CREATED_BY,
                  KudoBoard_Recipient: kudosboarditem.KUDOBOARD_RECIPIENT,
                  KudoBoard_Content: kudosboarditem.KUDOBOARD_CONTENT,
                  Last_Modified_By: kudosboarditem.LAST_MODIFIED_BY,
                  Last_Modified_Date: formattedLastModifiedDate,
                },
              ],
            }),
          }
        );
        if (!kudosboard_detail_res.ok || !kudosboard_info_res.ok) {
          throw new Error("Failed to update like count");
        }
      } catch (error) {
        console.error("Error updating like count:", error);
        // rollback state changes if error occurs
        setLikeStatus((prev) => ({
          ...prev,
          [name]: false, // reset like status to false
        }));
        setLikeCounts((prev) => ({
          ...prev,
          [name]: (prev[name] ?? 0) - 1, // decrement like count
        }));
        setLikedBy((prev) => ({
          ...prev,
          [name]: (() => {
            const updated = new Set(prev[name]);
            updated.delete(userinfo.username);
            return updated;
          })(),
        }));
        setAllKudos((prev) => {
          const kudos = prev[name]?.[0];
          if (!kudos) return prev;
          const updated = {
            ...kudos,
            KUDOBOARD_LIKE_COUNT: (kudos.KUDOBOARD_LIKE_COUNT ?? 0) + 1,
          };
          return { ...prev, [name]: [updated] };
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kudosLikes"] });
      queryClient.invalidateQueries({ queryKey: ["kudosData"] });
    },
  });

  const debounceMapRef = React.useRef(
    new Map<string, (...args: any[]) => void>()
  );

  const getDebouncedFunction = (itemName: string) => {
    if (!debounceMapRef.current.has(itemName)) {
      const debouncedFn = debounce((item: any, newStatus: boolean) => {
        processLike(item, newStatus);
      }, 1500);

      debounceMapRef.current.set(itemName, debouncedFn);
    }

    return debounceMapRef.current.get(itemName)!;
  };

  const processLike = async (item: any, newStatus: boolean) => {
    try {
      if (newStatus) {
        await handleAddLikeMutation.mutateAsync(item);
      } else {
        await handleRemoveLikeMutation.mutateAsync(item);
      }
    } catch (err) {
      console.error("Failed to update like", err);
    }
  };

  const handleLikeClick = (item: any, newStatus: boolean) => {
    const name = item.KUDOBOARD_NAME;

    // update state to be shown on UI immediately
    setLikeStatus((prev) => ({ ...prev, [name]: newStatus }));
    setLikeCounts((prev) => ({
      ...prev,
      [name]: (prev[name] ?? 0) + (newStatus ? 1 : -1),
    }));
    // since it is set ensures no duplicate like by same person
    //  - extra check, although technically not possible to like twice
    // if new status is true (liked) update likedby state to add username
    if (newStatus) {
      setLikedBy((prev) => ({
        ...prev,
        [name]: new Set(
          prev[name] ? [...prev[name], userinfo.username] : [userinfo.username]
        ),
      }));
    } else {
      // if new status is false (not liked) update likedby state to remove username
      setLikedBy((prev) => ({
        ...prev,
        [name]: (() => {
          const updated = new Set(prev[name]);
          updated.delete(userinfo.username);
          return updated;
        })(),
      }));
    }

    // get debounce of the respective item
    const debouncedFn = getDebouncedFunction(name);
    // use debounce to delay the API call
    debouncedFn(item, newStatus);
  };

  const kudosList = Object.values(allKudos).flat();
  const filteredData = kudosList
    .filter((item) =>
      Object.values(item).some((value) =>
        String(value).toLowerCase().includes(globalFilter.toLowerCase())
      )
    )
    .sort((a, b) => {
      const field =
        sortField === "created"
          ? "KUDOBOARD_CREATED_DATE"
          : sortField === "like"
          ? "KUDOBOARD_LIKE_COUNT"
          : "LAST_MODIFIED_DATE";
      const aValue =
        field === "KUDOBOARD_LIKE_COUNT"
          ? a[field] ?? 0
          : new Date(a[field]).getTime();
      const bValue =
        field === "KUDOBOARD_LIKE_COUNT"
          ? b[field] ?? 0
          : new Date(b[field]).getTime();

      return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
    });

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Input
            placeholder="Search by any field..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="max-w-sm"
          />
          <SortDropdown
            sortField={sortField}
            setSortField={setSortField}
            sortDirection={sortDirection}
            setSortDirection={setSortDirection}
          />
        </div>
        <div>
          <Button
            variant={"outline"}
            className="mr-2 align-top"
            onClick={() =>
              setTab((prev) =>
                prev === "kudosboard" ? "kudosleaderboard" : "kudosboard"
              )
            }
          >
            {tab === "kudosleaderboard" ? "KudosBoard" : "Ranking"}
          </Button>
          <AddKudoDialog
            userinfo={userinfo}
            allusersdata={allusersdata}
            allbadgesdata={validbadgesdata}
            kudostokens={kudostokens}
            rowsetter={(newrow: { KUDOBOARD_NAME: any }) => {
              setAllKudos((prev) => ({
                ...prev,
                [newrow.KUDOBOARD_NAME]: [newrow],
              }));
            }}
            constants={constants}
          />
        </div>
      </div>
      {tab == "kudosboard" ? (
        <div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredData.map((row, index) => (
              <Card key={index} className="w-full">
                <CardHeader>
                  <div className="flex flex-wrap gap-1">
                    {row.KUDOBOARD_BADGES?.map(
                      (
                        badge: { color: string; desc: string },
                        index: number
                      ) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className={`${badge.color} text-gray-900 px-3 py-1 rounded-full pointer-events-none`}
                        >
                          {badge.desc || ""}
                        </Badge>
                      )
                    )}
                  </div>
                  <div className="relative">
                    {/* Heart icon absolute top-right */}
                    <div className="absolute top-0 right-0">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="flex items-center gap-1 group cursor-pointer">
                              <Heart
                                className={`h-4 w-4 ${
                                  likeStatus[row.KUDOBOARD_NAME]
                                    ? "text-red-500"
                                    : "text-gray-500"
                                } transition-transform duration-300 group-hover:scale-125`}
                                onClick={() =>
                                  handleLikeClick(
                                    row,
                                    !likeStatus[row.KUDOBOARD_NAME]
                                  )
                                }
                              />
                              {likeCounts[row.KUDOBOARD_NAME] > 0 && (
                                <span>{likeCounts[row.KUDOBOARD_NAME]}</span>
                              )}
                            </div>
                          </TooltipTrigger>

                          {likedBy[row.KUDOBOARD_NAME] &&
                            likedBy[row.KUDOBOARD_NAME].size > 0 && (
                              <TooltipContent
                                side="top"
                                className="text-xs max-w-xs"
                              >
                                <div className="flex flex-col">
                                  {[...likedBy[row.KUDOBOARD_NAME]].map(
                                    (name, index) => (
                                      <span key={index}>{name}</span>
                                    )
                                  )}
                                </div>
                              </TooltipContent>
                            )}
                        </Tooltip>
                      </TooltipProvider>
                    </div>

                    {/* Title with padding to avoid overlap */}
                    <CardTitle className="text-lg pr-6 w-10/12">
                      {row.KUDOBOARD_CONTENT || "No title"}
                    </CardTitle>
                  </div>

                  <CardDescription>
                    <div>
                      <span>To:</span>
                      <div className="flex items-center gap-5">
                        {row.KUDOBOARD_RECIPIENT_AVATAR_FILENAME &&
                        row.KUDOBOARD_RECIPIENT_AVATAR_FILENAME.trim() !==
                          "" ? (
                          <ServerImage
                            filename={row.KUDOBOARD_RECIPIENT_AVATAR_FILENAME}
                            dir="avatars"
                            alt="user icon"
                            className="w-8 h-8 object-cover rounded-full cursor-pointer hover:scale-105 transition"
                          />
                        ) : (
                          <ServerImage
                            filename={"Avatar_00.PNG"}
                            dir="avatars"
                            alt="user icon"
                            className="w-8 h-8 object-cover rounded-full cursor-pointer hover:scale-105 transition"
                          />
                        )}
                        {row.KUDOBOARD_RECIPIENT_SHORT_DESCRIPTION}
                      </div>
                    </div>
                    <div className="mt-3">
                      <span>From:</span>
                      <div className="flex items-center gap-5">
                        {row.KUDOBOARD_AVATAR_FILENAME &&
                        row.KUDOBOARD_AVATAR_FILENAME.trim() !== "" ? (
                          <ServerImage
                            filename={row.KUDOBOARD_AVATAR_FILENAME}
                            dir="avatars"
                            alt="user icon"
                            className="w-8 h-8 object-cover rounded-full cursor-pointer hover:scale-105 transition"
                          />
                        ) : (
                          <ServerImage
                            filename={"Avatar_00.PNG"}
                            dir="avatars"
                            alt="user icon"
                            className="w-8 h-8 object-cover rounded-full cursor-pointer hover:scale-105 transition"
                          />
                        )}
                        {row.KUDOBOARD_CREATED_BY_SHORT_DESCRIPTION}
                      </div>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardFooter className="flex flex-col items-start gap-2">
                  <ViewKudosDialog
                    row={row}
                    rowsetter={(updatedRow) => {
                      if (updatedRow === null) {
                        setAllKudos((prev) => {
                          const newState = { ...prev };
                          delete newState[row.KUDOBOARD_NAME];
                          return newState;
                        });
                      } else {
                        setAllKudos((prev) => ({
                          ...prev,
                          [updatedRow.KUDOBOARD_NAME]: [updatedRow],
                        }));
                      }
                    }}
                    kudoslikedata={likedBy[row.KUDOBOARD_NAME]}
                    likestatus={likeStatus[row.KUDOBOARD_NAME]}
                    allbadgesdata={allbadgesdata}
                    validbadgesdata={validbadgesdata}
                    userinfo={userinfo}
                    constants={constants}
                  />
                </CardFooter>
              </Card>
            ))}
          </div>

          {filteredData.length === 0 && (
            <p className="text-center text-muted-foreground">
              No matching results.
            </p>
          )}
        </div>
      ) : (
        <KudosLeaderboard
          kudosData={kudosdata}
          useremail={userinfo.useremail}
          constants={constants}
        />
      )}
    </div>
  );
}
