"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CirclePlus } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { isValidIdeaKudoString } from "@/components/ideakudocomponents/IdeaKudoStringChecker";
import { timeout } from "@/components/uidelayer";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import styles from "./KudosBoard.module.css";
import TextAreaAutoSize from "react-textarea-autosize";
import { AddKudosDialogProps } from "./types";
import { UserInfo } from "@/types/user";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { URL } from "@/lib/constants";

export function AddKudoDialog({
  userinfo,
  allusersdata,
  allbadgesdata,
  kudostokens,
  constants,
  rowsetter,
}: AddKudosDialogProps) {
  const [open, setOpen] = useState(false);
  const [kudos, setKudos] = useState("");
  const [kudosRecipient, setKudosRecipient] = useState<UserInfo>({
    username: "",
    useremail: "",
    useravatar: "",
    userislocked: false,
  });
  const [kudosBadges, setKudosBadges] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [kudosTokenNumber, setKudosTokenNumber] = useState(0);
  const queryClient = useQueryClient();

  useEffect(() => {
    setKudosTokenNumber(kudostokens.ITEM_QUANTITY);
  }, [kudostokens.ITEM_QUANTITY]);

  const closeDialog = () => {
    setKudos("");
    setKudosRecipient({ username: "", useremail: "", useravatar: "", userislocked: false });
    setKudosBadges([]);
    setOpen(false);
    setIsSubmitting(false);
  };

  const errorAndCloseDialog = async (errorMessage: string) => {
    // not valid add string
    // does not proceed with execution
    closeDialog();
    await timeout(300);
    // show toast
    toast.error(`${errorMessage}`);
  };

  //////////////////////////////////////////////
  const addKudoMutation = useMutation({
    mutationFn: async ({
      content,
      kudosBadges,
    }: {
      content: string;
      kudosBadges: string[];
    }) => {
      const res = await fetch(`/api/snowflake/ideaboard?type=addkudos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          SqlData: [
            {
              KudoBoard_Name: "",
              KudoBoard_Recipient: kudosRecipient.useremail,
              KudoBoard_Content: content,
              KudoBoard_Badges: kudosBadges,
              KudoBoard_Like_Count: 0,
              Last_Modified_By: userinfo.useremail,
            },
          ],
        }),
      });

      if (!res.ok) {
        const resJson = await res.json();
        throw new Error(resJson?.error || "Failed to add kudos");
      }

      return { content, kudosBadges };
    },

    onSuccess: async ({
      content,
      kudosBadges,
    }: {
      content: string;
      kudosBadges: string[];
    }) => {
      queryClient.invalidateQueries({ queryKey: ["kudosData"] });

      rowsetter({
        KUDOBOARD_AVATAR_FILENAME: userinfo.useravatar,
        KUDOBOARD_BADGES: kudosBadges,
        KUDOBOARD_CONTENT: content,
        KUDOBOARD_CREATED_BY: userinfo.useremail,
        KUDOBOARD_CREATED_BY_SHORT_DESCRIPTION: userinfo.username,
        KUDOBOARD_CREATED_DATE: new Date().toISOString(),
        KUDOBOARD_LIKE_COUNT: 0,
        KUDOBOARD_NAME: "KudoBoard_2591c0ad-0e19-4c09-9c8d-402cfc6d2300",
        KUDOBOARD_RECIPIENT: kudosRecipient.useremail,
        KUDOBOARD_RECIPIENT_AVATAR_FILENAME: kudosRecipient.useravatar,
        KUDOBOARD_RECIPIENT_SHORT_DESCRIPTION: kudosRecipient.username,
        LAST_MODIFIED_BY: userinfo.useremail,
        LAST_MODIFIED_DATE: new Date().toISOString(),
      });

      closeDialog();
      await timeout(300);
      toast.success("Kudos has been added");

      const emailres = await fetch(`${URL}/api/emails/send-kudos-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: kudosRecipient }),
      });

      if (!emailres.ok) {
        let errorData;
        try {
          errorData = await emailres.json();
        } catch {
          errorData = { error: "No JSON response from server" };
        }
        throw new Error(`Failed to send email: ${errorData.error}`);
      }
    },

    onError: (error: any) => {
      console.error("Error adding kudos:", error.message);
      toast.error("Error adding kudos: " + error.message);
    },

    onSettled: () => {
      setIsSubmitting(false);
    },
  });
  //////////////////////////////////

  const handleKudoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const isValidKudo = isValidIdeaKudoString(false, kudos, constants);
    if (!isValidKudo.status) {
      errorAndCloseDialog(isValidKudo?.error ?? "Unknown error");
      return;
    } else if (
      kudosRecipient.useremail === "" ||
      kudosRecipient.useremail === userinfo.useremail
    ) {
      errorAndCloseDialog("recipient has to be filled and can't be yourself");
      return;
    } else if (kudosBadges.length === 0) {
      setIsSubmitting(false);
      toast.error("at least one badge has to be selected");
      return;
    }

    addKudoMutation.mutate({ content: kudos, kudosBadges: kudosBadges });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          disabled={!(kudosTokenNumber > 0)}
          onClick={() => {
            // if (true) {
            if (!(kudosTokenNumber > 0)) {
              toast.error("Not enough Kudos tokens!");
              setOpen(false);
            }
          }}
        >
          <CirclePlus className="h-7 w-7 mr-1" />
          {kudosTokenNumber > 0
            ? "Give Kudos"
            : "Give Kudos (not enough Kudos tokens!)"}
        </Button>
      </DialogTrigger>

      <DialogContent className={`${styles.envelopecontainer}`}>
        <div className={`${styles.envelopeflap}`} />
        <div className={`${styles.lettercontent}`}>
          <div className={`${styles.fadeInContent}`}>
            <form onSubmit={handleKudoSubmit}>
              <DialogHeader>
                <DialogTitle className="text-black">Give Kudos</DialogTitle>
                <DialogDescription>
                  Say thanks with a quick kudos.
                </DialogDescription>
              </DialogHeader>
              <div
                className={`my-3 h-[12rem] overflow-y-scroll ${styles.scrollContainer}`}
              >
                <Select
                  value={kudosRecipient.useremail}
                  onValueChange={(value) => {
                    const selectedUser = allusersdata.find(
                      (usr) => usr.useremail === value
                    );
                    if (selectedUser) setKudosRecipient(selectedUser);
                  }}
                >
                  <SelectTrigger className="w-full mb-2 text-gray-900">
                    <SelectValue placeholder="-- Select Recipient --" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-50 text-gray-900">
                    {allusersdata
                      .filter((usr) => !usr.userislocked) // exclude locked users
                      .map((usr) => (
                        <SelectItem key={usr.useremail} value={usr.useremail}>
                          {usr.username}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>

                <div id="kudos_badges" className="flex flex-wrap gap-2 my-3">
                  {allbadgesdata.map((badge) => {
                    const selected = kudosBadges.includes(badge.name);

                    return (
                      <Badge
                        key={badge.name}
                        variant="secondary"
                        className={`cursor-pointer select-none text-gray-900 px-3 py-1 rounded-full ${selected
                            ? `${badge.selected} ring-2 ring-amber-200 ring-offset-1 ring-offset-amber-50`
                            : `${badge.color}`
                          }`}
                        onClick={() => {
                          if (selected) {
                            setKudosBadges(
                              kudosBadges.filter((name) => name !== badge.name)
                            );
                          } else {
                            setKudosBadges([...kudosBadges, badge.name]);
                          }
                        }}
                      >
                        {badge.desc}
                      </Badge>
                    );
                  })}
                </div>
                <div className="grid gap-4 pb-4 pt-1">
                  <TextAreaAutoSize
                    id="kudos"
                    value={kudos}
                    className="p-2 border-1 border-gray-500 rounded-b-md focus:outline-none focus:ring-0 w-full text-black"
                    onChange={(e) => setKudos(e.target.value)}
                    placeholder="Write your kudos here..."
                    minRows={2}
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setKudos("");
                      setKudosBadges([]);
                      setKudosRecipient({
                        username: "",
                        useremail: "",
                        useravatar: "",
                        userislocked: false,
                      });
                    }}
                  >
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  type="submit"
                  className={`px-4 py-2 bg-[#0f0f0f] text-white rounded transition-colors 
                              hover:bg-[#5c5c5c] disabled:opacity-50 disabled:cursor-not-allowed`}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Send"}
                </Button>
              </DialogFooter>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
