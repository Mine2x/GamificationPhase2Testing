"use client";
import { isValidIdeaKudoString } from "@/components/ideakudocomponents/IdeaKudoStringChecker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { timeout } from "@/components/uidelayer";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import styles from "./IdeaBoard.module.css";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateFromSfToSf } from "@/components/SnowflakeDateFormatter";
import { URL } from "@/lib/constants";
import TextareaAutosize from "react-textarea-autosize";
import { debounce } from "lodash";
import React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ViewDialogProps } from "./types";
import ServerImage from "@/components/ServerImage";

export const formatDate = (dateString: string) => {
  const date = new Date(dateString + "Z");
  return isNaN(date.getTime())
    ? dateString
    : new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
        .format(date)
        .replace(/,/g, "");
};

export function ViewIdeaDialog({
  row,
  rowsetter,
  userinfo,
  idealikedata,
  likestatus,
  catdata,
  validcatdata,
  constants,
}: ViewDialogProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [content, setContent] = useState(row.IDEABOARD_CONTENT || "");
  const [isEditing, setIsEditing] = useState(false);
  const [ideaCategory, setIdeaCategory] = useState<
    { name: string; desc: string; color: string } | undefined
  >();
  const [likeStatus, setLikeStatus] = useState<boolean>();
  const [likeCount, setLikeCount] = useState<number>();
  const [validEditCategories, setValidEditCategories] = useState<any[]>([]);

  // const [comment, setComment] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    setContent(row.IDEABOARD_CONTENT || "");
    setLikeStatus(likestatus);
    setLikeCount(row.IDEABOARD_LIKE_COUNT);
    // map row.IDEABOARD_CATEGORY to category
    const cat = row.IDEABOARD_CATEGORY;
    setIdeaCategory(cat);
    const initialValidEditCategories = catdata.filter((cat) => {
      return (
        validcatdata.find((validCat) => validCat.name === cat.name) ||
        row.IDEABOARD_CATEGORY.name == cat.name
      );
    });
    setValidEditCategories(initialValidEditCategories);
  }, [row]);

  const handleRemoveLikeMutation = useMutation({
    mutationFn: async (ideaboarditem: any) => {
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
    },
    onError: (error: any) => {
      console.error("Error removing like:", error);
      toast.error("Failed to remove like");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ideaLikes"] });
      queryClient.invalidateQueries({ queryKey: ["ideaData"] });
    },
  });

  const handleAddLikeMutation = useMutation({
    mutationFn: async (ideaboarditem: any) => {
      const name = ideaboarditem.IDEABOARD_NAME;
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
      console.log("!!ideaboard date: ", ideaboarditem.LAST_MODIFIED_DATE);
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
    },
    onError: (error: any) => {
      toast.error("Failed to add like");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ideaLikes"] });
      queryClient.invalidateQueries({ queryKey: ["ideaData"] });
    },
  });

  const debounceFn = React.useMemo(
    () =>
      debounce((item: any, newStatus: boolean) => {
        processLike(item, newStatus);
      }, 1000),
    []
  );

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
    setLikeStatus(newStatus);
    setLikeCount((prev) => (prev ?? 0) + (newStatus ? 1 : -1));
    debounceFn(item, newStatus);
  };

  const handleEditIdeaMutation = useMutation({
    mutationFn: async ({ updatedContent, ideaCategory, row }: any) => {
      const isValidIdea = isValidIdeaKudoString(
        true,
        updatedContent,
        constants
      );
      if (!isValidIdea.status) {
        throw new Error(isValidIdea.error);
      }

      const formattedCreatedDate = await formatDateFromSfToSf(
        row.IDEABOARD_CREATED_DATE
      );
      const formattedLastModifiedDate = await formatDateFromSfToSf(
        row.LAST_MODIFIED_DATE
      );

      const res = await fetch(`/api/snowflake/ideaboard?type=editidea`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          SqlData: [
            {
              IdeaBoard_Name: row.IDEABOARD_NAME,
              IdeaBoard_Created_Date: formattedCreatedDate,
              IdeaBoard_Created_By: row.IDEABOARD_CREATED_BY,
              IdeaBoard_Category: ideaCategory?.name,
              IdeaBoard_Content: updatedContent,
              IdeaBoard_Like_Count: row.IDEABOARD_LIKE_COUNT,
              Last_Modified_By: userinfo.useremail,
              Last_Modified_Date: formattedLastModifiedDate,
            },
          ],
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.error || "Failed to update idea");
      }

      return {
        updatedContent,
        ideaCategory,
      };
    },
    onSuccess: async ({ updatedContent, ideaCategory }) => {
      rowsetter((prev: any) => ({
        ...prev,
        IDEABOARD_CONTENT: updatedContent,
        IDEABOARD_CATEGORY: ideaCategory?.name,
        LAST_MODIFIED_BY: userinfo.useremail,
        LAST_MODIFIED_DATE: new Date().toISOString(),
      }));

      setIsEditing(false);
      toast.success("Idea has been edited");

      queryClient.invalidateQueries({ queryKey: ["ideaData"] });
    },
    onError: async (error: any) => {
      setIsEditing(false);
      setDialogOpen(false);
      await timeout(500);
      toast.error(error.message);
    },
  });

  const handleDeleteIdeaMutation = useMutation({
    mutationFn: async (ideaItem: any) => {
      const res = await fetch(
        `${URL}/api/snowflake/ideaboard?type=deleteidea`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            SqlData: [
              {
                IdeaBoard_Name: ideaItem.IDEABOARD_NAME,
              },
            ],
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Failed to delete idea");
      }
    },
    onSuccess: async () => {
      rowsetter(null); // remove the row globally
      setDialogOpen(false);
      setConfirmDialogOpen(false);
      await timeout(500);
      toast.success("Idea has been deleted");
      queryClient.invalidateQueries({ queryKey: ["ideaData"] });
    },
    onError: (error: any) => {
      console.error("Error deleting idea:", error);
      toast.error("Failed to delete idea");
    },
  });

  return (
    <Dialog
      open={dialogOpen}
      onOpenChange={(isOpen) => {
        setDialogOpen(isOpen);
        if (!isOpen) {
          setIsEditing(false);
          setContent(row.IDEABOARD_CONTENT || "");
          setIdeaCategory(
            catdata.find((item) => item.name === row.IDEABOARD_CATEGORY.name)
          );
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="bg-card" variant="outline">
          View More!
        </Button>
      </DialogTrigger>
      <DialogContent
        className={`sm:max-w-[620px] bg-card ${styles.viewBookWrapper}`}
      >
        <div className={`${styles.viewBook}`}>
          <div className={`${styles.viewPage}`}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-6">
                {isEditing ? (
                  <div
                    className={`flex gap-2 overflow-x-auto ${styles.viewScrollContainer}`}
                  >
                    {validEditCategories.map((item) => (
                      <div key={item.name} className="items-center gap-2">
                        <Badge
                          variant="secondary"
                          className={`bg-blue-200 dark:bg-blue-800 text-gray-900 px-3 py-1 rounded-full ${
                            ideaCategory && ideaCategory.name === item.name
                              ? `${item.selected} ring-2 ring-offset-2 ring-primary/20`
                              : item.color
                          }`}
                          onClick={() => setIdeaCategory(item)}
                        >
                          {item.desc}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Badge
                    variant="secondary"
                    className={`${ideaCategory?.color} text-gray-900 px-3 py-1 rounded-full pointer-events-none`}
                  >
                    {ideaCategory?.desc || ""}
                  </Badge>
                )}
              </DialogTitle>
            </DialogHeader>
            <div className="h-[375px]">
              <div
                className={`overflow-y-auto max-h-[60vh] pr-5 ${styles.viewScrollContainer}`}
              >
                <div className="grid gap-4 py-2">
                  <div className="space-y-3">
                    <div className="flex justify-between flex-wrap gap-4">
                      <div className="flex gap-4">
                        <div className="flex gap-3">
                          {/* <Avatar className="h-9 w-9 object-cover">
                            <AvatarImage
                              src={`/api/assets/${row.IDEABOARD_AVATAR_FILENAME}?dir=avatars`}
                              alt="Hellmann Worldwide Logistics"
                            />
                            <AvatarFallback>HWL</AvatarFallback>
                          </Avatar> */}
                          <ServerImage
                            filename={row.IDEABOARD_AVATAR_FILENAME || "Avatar_00.PNG"}
                            dir="avatars"
                            alt="user icon"
                            className="w-8 h-8 object-cover rounded-full cursor-pointer hover:scale-105 transition"
                          />
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {row.IDEABOARD_CREATED_BY_SHORT_DESCRIPTION}
                            </p>
                            <p className="text-xs text-gray-900">
                              Product Manager
                            </p>
                          </div>
                        </div>
                        <Separator
                          orientation="vertical"
                          className="h-8 bg-foreground"
                        />
                        <div className="text-sm max-w-40 text-gray-900">
                          {"Created on " +
                            formatDate(row.IDEABOARD_CREATED_DATE)}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Button
                          variant="viewidealike"
                          className="gap-2 bg-transparent"
                          onClick={() => handleLikeClick(row, !likeStatus)}
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              likeStatus ? "text-red-500" : "text-gray-500"
                            }`}
                          />
                          <span className="font-medium text-gray-900">
                            {likeCount ?? 0}
                          </span>
                          <span className="text-gray-900">likes</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="w-full h-px bg-muted-foreground mt-2" />
                  {isEditing ? (
                    <>
                      <form>
                        <div className="w-full">
                          <Card className="bg-amber-50">
                            <CardHeader>
                              <CardTitle className="flex items-center gap-2">
                                <div className="h-2 w-2 bg-orange-700 rounded-full"></div>
                                <span className="text-black">Content</span>
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <TextareaAutosize
                                id="NewContent"
                                name="NewContent"
                                defaultValue={row.IDEABOARD_CONTENT}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Write your idea here..."
                                minRows={2}
                                maxRows={10}
                                className="focus:outline-none focus:ring-0 border border-accent-foreground rounded-md w-full text-gray-500"
                              />
                            </CardContent>
                          </Card>
                        </div>
                      </form>
                    </>
                  ) : (
                    <>
                      <Card className="bg-amber-50">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <div className="h-2 w-2 bg-orange-700 rounded-full"></div>
                            <span className="text-black">Content</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="prose prose-sm max-w-none mb-5">
                          <p className="text-gray-900 leading-relaxed">
                            {row.IDEABOARD_CONTENT}
                          </p>
                        </CardContent>
                      </Card>
                    </>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter>
              {userinfo.useremail === row.IDEABOARD_CREATED_BY && (
                <div className="flex justify-end space-x-2">
                  {isEditing ? (
                    <>
                      <span className="text-xs text-gray-900">
                        {row.IDEABOARD_NAME}
                      </span>
                      <Button
                        className="px-4 py-2 bg-[#f3e5ab] text-black rounded transition-colors hover:bg-[#e0c97f] disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() => {
                          const original = catdata.find(
                            (item) => item.name === row.IDEABOARD_CATEGORY.name
                          );
                          setIdeaCategory(original);
                          setIsEditing(false);
                        }}
                      >
                        Cancel Edit
                      </Button>
                      <Button
                        className="px-4 py-2 bg-[#f3e5ab] text-black rounded transition-colors hover:bg-[#e0c97f] disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() =>
                          handleEditIdeaMutation.mutate({
                            updatedContent: content,
                            ideaCategory,
                            row,
                          })
                        }
                      >
                        Save Edit
                      </Button>
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-gray-900">
                        {row.IDEABOARD_NAME}
                      </span>
                      <Button
                        className="px-4 py-2 bg-[#f3e5ab] text-black rounded transition-colors hover:bg-[#e0c97f] disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() => setIsEditing(true)}
                      >
                        Edit
                      </Button>
                      <Dialog
                        open={confirmDialogOpen}
                        onOpenChange={setConfirmDialogOpen}
                      >
                        <DialogTrigger asChild>
                          <Button className="px-4 py-2 bg-[#f3e5ab] text-black rounded transition-colors hover:bg-[#e0c97f] disabled:opacity-50 disabled:cursor-not-allowed">
                            Delete
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-card">
                          <DialogHeader>
                            <DialogTitle>Confirm Delete</DialogTitle>
                          </DialogHeader>
                          <p className="text-gray-200">
                            Are you sure you want to delete this idea?
                          </p>
                          <DialogFooter>
                            <Button
                              variant="outline"
                              onClick={() => setConfirmDialogOpen(false)}
                            >
                              Cancel
                            </Button>
                            <Button
                              className="bg-red-500 hover:bg-red-600 text-white"
                              onClick={() =>
                                handleDeleteIdeaMutation.mutate(row)
                              }
                            >
                              Confirm Delete
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </>
                  )}
                </div>
              )}
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
