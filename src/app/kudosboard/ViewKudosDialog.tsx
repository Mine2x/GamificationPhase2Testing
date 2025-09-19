import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { useEffect, useState, useMemo } from "react";
import styles from "./KudosBoard.module.css";
import { URL } from "@/lib/constants";
import { timeout } from "@/components/uidelayer";
import { toast } from "sonner";
import TextAreaAutoSize from "react-textarea-autosize";
import { formatDateFromSfToSf } from "@/components/SnowflakeDateFormatter";
import { Heart } from "lucide-react";
import { datedisplaysf } from "@/components/datedisplayer";
import { Separator } from "@/components/ui/separator";
import { debounce } from "lodash";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import ServerImage from "@/components/ServerImage";
import { isValidIdeaKudoString } from "@/components/ideakudocomponents/IdeaKudoStringChecker";
import { ViewsKudosProps } from "./types";

export default function ViewKudosDialog({
  row,
  rowsetter,
  userinfo,
  kudoslikedata,
  likestatus,
  allbadgesdata,
  validbadgesdata,
  constants,
}: ViewsKudosProps) {
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState<boolean>(false);
  const [content, setContent] = useState<string>("");
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [curKudoBadge, setCurKudoBadge] = useState<string[]>([]);
  const [newKudoBadge, setNewKudoBadge] = useState<string[]>([]);
  const [likeStatus, setLikeStatus] = useState<boolean>();
  const [likeCount, setLikeCount] = useState<number>();
  const [validEditBadges, setValidEditBadges] = useState<any[]>([]);
  const queryClient = useQueryClient();

  useEffect(() => {
    // get a set of valid edit badges
    // filter allbadgesdata to include elements in validbadgesdata or row.
    const initialValidEditBadges = allbadgesdata.filter((badge) => {
      return (
        validbadgesdata.some((validBadge) => validBadge.name === badge.name) ||
        row.KUDOBOARD_BADGES?.name?.includes(badge.name)
      );
    });
    setLikeStatus(likestatus);
    setLikeCount(row.KUDOBOARD_LIKE_COUNT);
    setValidEditBadges(initialValidEditBadges);
    resetFields();
  }, [row, allbadgesdata, likestatus]);

  const resetFields = () => {
    setContent(row.KUDOBOARD_CONTENT);
    setCurKudoBadge(row.KUDOBOARD_BADGES);
    setNewKudoBadge(row.KUDOBOARD_BADGES);
  };

  const handleRemoveLikeMutation = useMutation({
    mutationFn: async (kudosboarditem: any) => {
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
                KudoBoard_Delete_Badges: [],
                KudoBoard_Add_Badges: [],
              },
            ],
          }),
        }
      );

      if (!kudosboard_detail_res.ok || !kudosboard_info_res.ok) {
        throw new Error("Failed to update like count");
      }
    },
    onError: (error: any) => {
      console.error("Error removing like:", error);
      toast.error("Failed to remove like");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kudosData"] });
      queryClient.invalidateQueries({ queryKey: ["kudosLikes"] });
    },
  });

  const handleAddLikeMutation = useMutation({
    mutationFn: async (kudosboarditem: any) => {
      const name = kudosboarditem.KUDOBOARD_NAME;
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
                KudoBoard_Delete_Badges: [],
                KudoBoard_Add_Badges: [],
              },
            ],
          }),
        }
      );

      if (!kudosboard_detail_res.ok || !kudosboard_info_res.ok) {
        console.log(kudosboard_detail_res);
        console.log(kudosboard_info_res);
        throw new Error("Failed to update like count");
      }
    },
    onError: (error: any) => {
      console.error("Error adding like:", error);
      toast.error("Failed to add like");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kudosData"] });
      queryClient.invalidateQueries({ queryKey: ["kudosLikes"] });
    },
  });

  const debounceFn = useMemo(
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

  const handleEditMutation = useMutation({
    mutationFn: async () => {
      const isValidKudo = isValidIdeaKudoString(false, content, constants);
      if (!isValidKudo.status) {
        throw new Error(isValidKudo.error);
      }

      const formattedCreatedDate = await formatDateFromSfToSf(
        row.KUDOBOARD_CREATED_DATE
      );
      const formattedlastModifiedDate = await formatDateFromSfToSf(
        row.LAST_MODIFIED_DATE
      );
      const deleteSet = curKudoBadge
        .filter((item) => !newKudoBadge.includes(item))
        .flatMap((item: any) => item.name);
      const addSet = newKudoBadge
        .filter((item) => !curKudoBadge.includes(item))
        .flatMap((item: any) => item.name);
      const res = await fetch(`${URL}/api/snowflake/ideaboard?type=editkudos`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          SqlData: [
            {
              KudoBoard_Name: row.KUDOBOARD_NAME,
              KudoBoard_Created_Date: formattedCreatedDate,
              KudoBoard_Created_By: row.KUDOBOARD_CREATED_BY,
              KudoBoard_Recipient: row.KUDOBOARD_RECIPIENT,
              KudoBoard_Content: content,
              Last_Modified_By: userinfo.useremail,
              Last_Modified_Date: formattedlastModifiedDate,
              KudoBoard_Delete_Badges: deleteSet,
              KudoBoard_Add_Badges: addSet,
            },
          ],
        }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.error || "Failed to update kudos");
      }
      // happy path
      rowsetter({
        ...row,
        KUDOBOARD_BADGES: newKudoBadge,
        KUDOBOARD_CONTENT: content,
        LAST_MODIFIED_BY: userinfo.useremail,
        LAST_MODIFIED_DATE: new Date().toISOString(),
      });
      // close the modal
      setDialogOpen(false);
      // reset editing state
      setIsEditing(false);
      // await timeout(500);
      // show toaster
      toast.success("Kudos has been updated");
    },
    onError: (error: any) => {
      console.error("Error editing kudos:", error);
      toast.error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kudosData"] });
    },
  });

  const handleDeleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(
        `${URL}/api/snowflake/ideaboard?type=deletekudos`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            SqlData: [
              {
                KudoBoard_Name: row.KUDOBOARD_NAME,
              },
            ],
          }),
        }
      );
      if (!res.ok) {
        throw new Error("Failed to delete kudos");
      }
      // happy path
      rowsetter(null);
      // close the modal
      setDialogOpen(false);
      setConfirmDialogOpen(false);
      await timeout(500);
      // show toaster
      toast.success("Kudos has been deleted");
    },
    onError: (error: any) => {
      console.error("Error deleting kudos:", error);
      toast.error("Failed to delete kudos");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kudosData"] });
    },
  });

  return (
    <Dialog
      open={dialogOpen}
      onOpenChange={(isOpen) => {
        setDialogOpen(isOpen);
        if (!isOpen) {
          setIsEditing(false);
          setContent(row.KUDOBOARD_CONTENT || "");
        }
      }}
    >
      <form>
        <DialogTrigger asChild>
          <Button className="bg-card" variant="outline">
            View More!
          </Button>
        </DialogTrigger>
        <DialogContent
          className={`sm:max-w-[500px] ${styles.envelopecontainer}`}
        >
          <div className={`${styles.viewlettercontent}`}>
            <DialogHeader>
              <DialogTitle className="text-center text-black">
                Kudos view
              </DialogTitle>
            </DialogHeader>
            <div
              className={`my-4 sm:max-w-[410px] h-52 overflow-y-auto ${styles.viewScrollContainer}`}
            >
              {isEditing ? (
                <div>
                  <div
                    className={`flex gap-2 mb-4 overflow-x-auto ${styles.editScrollContainer}`}
                  >
                    {validEditBadges.map((badge) => {
                      const selected = newKudoBadge.some(
                        (b: any) => b.name === badge.name
                      );

                      return (
                        <Badge
                          key={badge.name}
                          variant="secondary"
                          className={`cursor-pointer select-none text-gray-900 px-3 py-1 rounded-full ${
                            selected
                              ? `${badge.selected} ring-2 ring-amber-200 ring-offset-1 ring-offset-amber-50`
                              : `${badge.color}`
                          }`}
                          onClick={() => {
                            if (selected) {
                              setNewKudoBadge(
                                newKudoBadge.filter(
                                  (e: any) => e.name !== badge.name
                                )
                              );
                            } else {
                              setNewKudoBadge([...newKudoBadge, badge]);
                            }
                          }}
                        >
                          {badge.desc}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex gap-2 mb-4">
                    {curKudoBadge?.map((badge: any) => (
                      <Badge
                        key={badge.name}
                        variant="secondary"
                        className={`${badge.color} text-gray-900 px-3 py-1 rounded-full pointer-events-none`}
                      >
                        {badge.desc}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              <div className="space-y-3 mb-5">
                <div className="flex justify-between flex-wrap gap-4">
                  <div className="flex gap-4">
                    <div className="flex gap-3">
                      <ServerImage
                        filename={row.KUDOBOARD_AVATAR_FILENAME}
                        dir="avatars"
                        alt="user icon"
                        className="w-9 h-9 object-cover rounded-full cursor-pointer hover:scale-105 transition"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {row.KUDOBOARD_CREATED_BY_SHORT_DESCRIPTION}
                        </p>
                        <p className="text-xs text-gray-900">Organisation</p>
                      </div>
                    </div>
                    <Separator
                      orientation="vertical"
                      className="h-8 bg-accent"
                    />
                    <div className="text-sm max-w-40 text-gray-900">
                      {"Created on " +
                        datedisplaysf(row.KUDOBOARD_CREATED_DATE)}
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
              {isEditing ? (
                <TextAreaAutoSize
                  id="kudos"
                  name="NewContent"
                  defaultValue={row.KUDOBOARD_CONTENT}
                  className="p-2 border-1 border-gray-500 rounded-b-md focus:outline-none focus:ring-0 w-full text-black"
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your kudos here..."
                  minRows={2}
                  required
                />
              ) : (
                <p className="text-gray-900 leading-relaxed">{content}</p>
              )}
            </div>
            <DialogFooter>
              {userinfo.useremail === row.KUDOBOARD_CREATED_BY && (
                <div>
                  {isEditing ? (
                    <div className="gap-2 flex">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsEditing(false);
                          resetFields();
                        }}
                      >
                        Cancel Edit
                      </Button>
                      <Button
                        type="submit"
                        onClick={() => handleEditMutation.mutateAsync()}
                      >
                        Save Edit
                      </Button>
                    </div>
                  ) : (
                    <div className="gap-2 flex">
                      <Button
                        variant="outline"
                        onClick={() => setIsEditing(true)}
                      >
                        Edit
                      </Button>
                      <Dialog
                        open={confirmDialogOpen}
                        onOpenChange={setConfirmDialogOpen}
                      >
                        <DialogTrigger asChild>
                          <Button className="px-4 py-2 text-black rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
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
                              onClick={() => handleDeleteMutation.mutateAsync()}
                            >
                              Confirm Delete
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  )}
                </div>
              )}
            </DialogFooter>
          </div>
        </DialogContent>
      </form>
    </Dialog>
  );
}
