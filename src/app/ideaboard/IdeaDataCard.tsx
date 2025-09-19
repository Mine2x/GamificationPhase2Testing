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
import { ViewIdeaDialog } from "./ViewIdeaDialog";
import { Heart } from "lucide-react";
import { User } from "lucide-react";
import { constant, debounce } from "lodash";
import SortDropdown from "@/components/ideakudocomponents/IdeaKudoSortDropdown";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AddIdeaDialog } from "./AddIdeaDialog";
import { URL } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import IdeaLeaderBoard from "./IdeaLeaderBoard";
import { formatDateFromSfToSf } from "@/components/SnowflakeDateFormatter";
import { IdeaData, IdeaDataCardProps } from "./types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import ServerImage from "@/components/ServerImage";

export default function IdeaDataCard({
  ideadata,
  ideacatdata,
  validideacatdata,
  useridealikedata,
  idealikedata,
  userinfo,
  constants,
}: IdeaDataCardProps) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [tab, setTab] = useState<"ideaboard" | "idealeaderboard">("ideaboard");
  const [allIdea, setAllIdea] = useState<Record<string, IdeaData[]>>({});
  const [likeStatus, setLikeStatus] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [likedBy, setLikedBy] = useState<Record<string, Set<string>>>({});
  const [sortField, setSortField] = useState("created"); // or 'modified'
  const [sortDirection, setSortDirection] = useState("desc"); // or 'asc'
  const queryClient = useQueryClient();

  // handle on render to update like states
  React.useEffect(() => {
    const initialStatus: Record<string, boolean> = {};
    const initialIdea: Record<string, IdeaData[]> = {};
    const initialCounts: Record<string, number> = {};
    const initialLikedBy: Record<string, Set<string>> = {};

    ideadata.forEach((item) => {
      initialStatus[item.IDEABOARD_NAME] = useridealikedata.includes(
        item.IDEABOARD_NAME
      );
      initialCounts[item.IDEABOARD_NAME] = item.IDEABOARD_LIKE_COUNT;
      // use sets as ideaboard names are unique
      initialLikedBy[item.IDEABOARD_NAME] = new Set();
    });

    // iterate through like list to populate initialLikedBy
    idealikedata.forEach((item) => {
      initialLikedBy[item.IDEABOARD_NAME]?.add(item.IDEABOARD_LIKE_BY);
    });

    // initialise idea state
    ideadata.forEach((item) => {
      initialIdea[item.IDEABOARD_NAME] = [item];
    });

    setLikeStatus(initialStatus);
    setLikeCounts(initialCounts);
    setLikedBy(initialLikedBy);
    setAllIdea(initialIdea);
  }, [ideadata, useridealikedata, idealikedata]);

  const removeLikeMutation = useMutation({
    mutationFn: async (ideaboarditem: any) => {
      const name = ideaboarditem.IDEABOARD_NAME;

      try {
        const formattedLastModifiedDate = await formatDateFromSfToSf(
          ideaboarditem.LAST_MODIFIED_DATE
        );
        const ideaboard_detail_res = await fetch(
          `${URL}/api/snowflake/ideaboard?type=removeidealike`,
          {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              SqlData: [
                {
                  IdeaBoard_Name: ideaboarditem.IDEABOARD_NAME,
                  IdeaBoard_Like_By: userinfo.useremail,
                  Last_Modified_Date: formattedLastModifiedDate,
                },
              ],
            }),
          }
        );
        const formattedCreatedDate = await formatDateFromSfToSf(
          ideaboarditem.IDEABOARD_CREATED_DATE
        );
        const ideaboard_info_res = await fetch(
          `${URL}/api/snowflake/ideaboard?type=editidea`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              SqlData: [
                {
                  IdeaBoard_Name: ideaboarditem.IDEABOARD_NAME,
                  IdeaBoard_Created_Date: formattedCreatedDate,
                  IdeaBoard_Created_By: ideaboarditem.IDEABOARD_CREATED_BY,
                  IdeaBoard_Category: ideaboarditem.IDEABOARD_CATEGORY.name,
                  IdeaBoard_Content: ideaboarditem.IDEABOARD_CONTENT,
                  Last_Modified_By: userinfo.useremail,
                  Last_Modified_Date: formattedLastModifiedDate,
                },
              ],
            }),
          }
        );

        if (!ideaboard_detail_res.ok || !ideaboard_info_res.ok) {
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
        setAllIdea((prev) => {
          const idea = prev[name]?.[0];
          if (!idea) return prev;
          const updated = {
            ...idea,
            IDEABOARD_LIKE_COUNT: (idea.IDEABOARD_LIKE_COUNT ?? 0) + 1,
          };
          return { ...prev, [name]: [updated] };
        });
      }
    },
    onSuccess: () => {
      // invalid two queires triggering client side fetching and updating of client side server cache
      queryClient.invalidateQueries({ queryKey: ["ideaLikes"] });
      queryClient.invalidateQueries({ queryKey: ["ideaData"] });
    },
  });

  const addLikeMutation = useMutation({
    mutationFn: async (ideaboarditem: any) => {
      const name = ideaboarditem.IDEABOARD_NAME;
      try {
        const ideaboard_detail_res = await fetch(
          `${URL}/api/snowflake/ideaboard?type=addidealike`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              SqlData: [
                {
                  IdeaBoard_Name: name,
                  IdeaBoard_Like_By: userinfo.useremail,
                  Last_Modified_By: userinfo.useremail,
                },
              ],
            }),
          }
        );
        const formattedLastModifiedDate = await formatDateFromSfToSf(
          ideaboarditem.LAST_MODIFIED_DATE
        );
        const formattedCreatedDate = await formatDateFromSfToSf(
          ideaboarditem.IDEABOARD_CREATED_DATE
        );
        const ideaboard_info_res = await fetch(
          `${URL}/api/snowflake/ideaboard?type=editidea`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              SqlData: [
                {
                  IdeaBoard_Name: name,
                  IdeaBoard_Created_Date: formattedCreatedDate,
                  IdeaBoard_Created_By: ideaboarditem.IDEABOARD_CREATED_BY,
                  IdeaBoard_Category: ideaboarditem.IDEABOARD_CATEGORY.name,
                  IdeaBoard_Content: ideaboarditem.IDEABOARD_CONTENT,
                  Last_Modified_By: ideaboarditem.LAST_MODIFIED_BY,
                  Last_Modified_Date: formattedLastModifiedDate,
                },
              ],
            }),
          }
        );
        if (!ideaboard_detail_res.ok || !ideaboard_info_res.ok) {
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
        setAllIdea((prev) => {
          const idea = prev[name]?.[0];
          if (!idea) return prev;
          const updated = {
            ...idea,
            IDEABOARD_LIKE_COUNT: (idea.IDEABOARD_LIKE_COUNT ?? 0) + 1,
          };
          return { ...prev, [name]: [updated] };
        });
      }
    },
    onSuccess: () => {
      // invalid two queires triggering client side fetching and updating of client side server cache
      queryClient.invalidateQueries({ queryKey: ["ideaLikes"] });
      queryClient.invalidateQueries({ queryKey: ["ideaData"] });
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
        await addLikeMutation.mutateAsync(item);
      } else {
        await removeLikeMutation.mutateAsync(item);
      }
    } catch (err) {
      console.error("Failed to update like", err);
    }
  };

  const handleLikeClick = (item: any, newStatus: boolean) => {
    const name = item.IDEABOARD_NAME;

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

  const ideaList = Object.values(allIdea).flat();
  const filteredData = ideaList
    .filter((item) =>
      Object.values(item).some((value) =>
        String(value).toLowerCase().includes(globalFilter.toLowerCase())
      )
    )
    .sort((a, b) => {
      const field =
        sortField === "created"
          ? "IDEABOARD_CREATED_DATE"
          : sortField === "like"
          ? "IDEABOARD_LIKE_COUNT"
          : "LAST_MODIFIED_DATE";
      const aValue =
        field === "IDEABOARD_LIKE_COUNT"
          ? a[field] ?? 0
          : new Date(a[field]).getTime();
      const bValue =
        field === "IDEABOARD_LIKE_COUNT"
          ? b[field] ?? 0
          : new Date(b[field]).getTime();

      return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
    });

  return (
    <div className="space-y-6">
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
            sortDirection={sortDirection}
            setSortField={setSortField}
            setSortDirection={setSortDirection}
          />
        </div>
        <div>
          <Button
            variant={"outline"}
            className="mr-2 align-top"
            onClick={() =>
              setTab((prev) =>
                prev === "ideaboard" ? "idealeaderboard" : "ideaboard"
              )
            }
          >
            {tab === "idealeaderboard" ? "IdeaBoard" : "Ranking"}
          </Button>
          <AddIdeaDialog
            userinfo={userinfo}
            rowsetter={(newrow) => {
              setAllIdea((prev) => ({
                ...prev,
                [newrow.IDEABOARD_NAME]: [newrow],
              }));
            }}
            ideacatdata={validideacatdata}
            constants={constants}
          />
        </div>
      </div>
      {tab == "ideaboard" ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredData.map((row, index) => (
            <Card key={index} className="w-full relative">
              <CardHeader>
                {row.IDEABOARD_CATEGORY ? (
                  <Badge
                    variant="secondary"
                    className={`${row.IDEABOARD_CATEGORY.color} text-gray-900 px-3 py-1 rounded-full pointer-events-none`}
                  >
                    {row.IDEABOARD_CATEGORY.desc || ""}
                  </Badge>
                ) : null}

                <div className="relative">
                  {/* Heart icon positioned top-right */}
                  <div className="absolute top-0 right-0">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center gap-1 group cursor-pointer">
                            <Heart
                              className={`h-4 w-4 ${
                                likeStatus[row.IDEABOARD_NAME]
                                  ? "text-red-500"
                                  : "text-gray-500"
                              } transition-transform duration-300 group-hover:scale-125`}
                              onClick={() =>
                                handleLikeClick(
                                  row,
                                  !likeStatus[row.IDEABOARD_NAME]
                                )
                              }
                            />
                            {likeCounts[row.IDEABOARD_NAME] > 0 && (
                              <span>{likeCounts[row.IDEABOARD_NAME]}</span>
                            )}
                          </div>
                        </TooltipTrigger>
                        {likedBy[row.IDEABOARD_NAME] &&
                          likedBy[row.IDEABOARD_NAME].size > 0 && (
                            <TooltipContent
                              side="top"
                              className="text-xs max-w-xs"
                            >
                              <div className="flex flex-col">
                                {[...likedBy[row.IDEABOARD_NAME]].map(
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

                  {/* Card title with full width */}
                  <CardTitle className="text-lg pr-6">
                    {row.IDEABOARD_CONTENT || "No title"}
                  </CardTitle>
                </div>

                <CardDescription>
                  <div className="flex items-center gap-5 mt-2">
                    {row.IDEABOARD_AVATAR_FILENAME &&
                    row.IDEABOARD_AVATAR_FILENAME.trim() !== "" ? (
                      <ServerImage
                        filename={row.IDEABOARD_AVATAR_FILENAME}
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
                    {row.IDEABOARD_CREATED_BY_SHORT_DESCRIPTION}
                  </div>
                </CardDescription>
              </CardHeader>

              <CardFooter>
                <ViewIdeaDialog
                  row={allIdea[row.IDEABOARD_NAME][0]}
                  rowsetter={(updatedRow) => {
                    if (updatedRow === null) {
                      setAllIdea((prev) => {
                        const newState = { ...prev };
                        delete newState[row.IDEABOARD_NAME];
                        return newState;
                      });
                    } else {
                      setAllIdea((prev) => ({
                        ...prev,
                        [updatedRow.IDEABOARD_NAME]: [updatedRow],
                      }));
                    }
                  }}
                  userinfo={userinfo}
                  idealikedata={likedBy[row.IDEABOARD_NAME]}
                  likestatus={likeStatus[row.IDEABOARD_NAME]}
                  catdata={ideacatdata}
                  validcatdata={validideacatdata}
                  constants={constants}
                />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <IdeaLeaderBoard
          ideaData={ideadata}
          useremail={userinfo.useremail}
          constants={constants}
        />
      )}

      {filteredData.length === 0 && (
        <p className="text-center text-muted-foreground">
          No matching results.
        </p>
      )}
    </div>
  );
}
