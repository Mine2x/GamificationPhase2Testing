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
import { useState } from "react";
import { toast } from "sonner";
import { isValidIdeaKudoString } from "@/components/ideakudocomponents/IdeaKudoStringChecker";
import { timeout } from "@/components/uidelayer";
import styles from "./IdeaBoard.module.css";
import TextareaAutosize from "react-textarea-autosize";
import { AddIdeaDialogProps } from "./types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function AddIdeaDialog({
  userinfo,
  rowsetter,
  ideacatdata,
  constants,
}: AddIdeaDialogProps) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [ideaCategory, setIdeaCategory] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();

  const resetField = () => {
    setContent("");
    setIdeaCategory("CATEGORY_01");
  };

  const addIdeaMutation = useMutation({
    mutationFn: async ({
      content,
      ideaCategory,
    }: {
      content: string;
      ideaCategory: string;
    }) => {
      const res = await fetch(`/api/snowflake/ideaboard?type=addidea`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          SqlData: [
            {
              IdeaBoard_Name: "",
              IdeaBoard_Content: content,
              IdeaBoard_Category: ideaCategory,
              IdeaBoard_Like_Count: 0,
              Last_Modified_By: userinfo.useremail,
            },
          ],
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to add idea");
      }

      return { content, ideaCategory };
    },

    onSuccess: async ({
      content,
      ideaCategory,
    }: {
      content: string;
      ideaCategory: string;
    }) => {
      queryClient.invalidateQueries({ queryKey: ["ideaData"] });

      rowsetter({
        IDEABOARD_AVATAR_FILENAME: userinfo.useravatar,
        IDEABOARD_NAME: "IdeaBoard_1jdn39-dasj2kid0-122",
        IDEABOARD_CONTENT: content,
        IDEABOARD_CATEGORY: ideaCategory,
        IDEABOARD_CREATED_BY: userinfo.useremail,
        IDEABOARD_CREATED_BY_SHORT_DESCRIPTION: userinfo.username,
        IDEABOARD_CREATED_DATE: new Date().toISOString(),
        IDEABOARD_LIKE_COUNT: 0,
        LAST_MODIFIED_BY: userinfo.useremail,
        LAST_MODIFIED_DATE: new Date().toISOString(),
      });

      resetField();
      setOpen(false);
      await timeout(300);
      toast.success("Idea has been added");
    },

    onError: (error: any) => {
      console.error("Error adding idea:", error);
      toast.error("Failed to add idea");
    },

    onSettled: () => {
      setIsSubmitting(false);
    },
  });

  const handleIdeaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const isValidIdea = isValidIdeaKudoString(true, content, constants);
    if (!isValidIdea.status) {
      // not valid add string
      // does not proceed with execution
      resetField();
      setOpen(false);
      setIsSubmitting(false);
      await timeout(300);
      // show toast
      toast.error(isValidIdea.error);
      return;
    }
    // check if idea category has been selected
    if (!ideaCategory) {
      // not valid add string
      // does not proceed with execution
      setIsSubmitting(false);
      await timeout(300);
      // show toast
      toast.error("Please select a category");
      return;
    }
    addIdeaMutation.mutate({ content, ideaCategory });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="addidea">
          <CirclePlus className="h-7 w-7 mr-0.5" />
          Add Idea
        </Button>
      </DialogTrigger>
      <DialogContent className={`text-gray-700 ${styles.addBookWrapper}`}>
        <div className={styles.addBook}>
          <div className={styles.addPageLeft}>
            <div className={styles.fadeInContent}>
              <form onSubmit={handleIdeaSubmit} className="w-full">
                <DialogHeader>
                  <DialogTitle className="text-black">Add Idea</DialogTitle>
                  <DialogDescription>
                    <span className="text-xs">
                      Add a new idea in seconds—no friction, just flow.
                    </span>
                  </DialogDescription>
                </DialogHeader>
                <div
                  className={`mt-3 overflow-y-auto max-h-[21rem] ${styles.scrollContainer}`}
                >
                  <div className="grid gap-2 py-3">
                    <label
                      htmlFor="title"
                      className="text-black text-sm font-semibold"
                    >
                      Category
                    </label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 px-2 pb-2">
                      {ideacatdata.map((category: any) => (
                        <button
                          key={category.desc}
                          type="button"
                          onClick={() => setIdeaCategory(category.name)}
                          className={`
                        relative flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all duration-200 transform hover:scale-105 hover:shadow-md
                        ${
                          ideaCategory === category.name
                            ? `${category.selected} ring-2 ring-offset-2 ring-primary/20`
                            : category.color
                        }
                      `}
                        >
                          <div className="text-2xl mb-2">{category.icon}</div>
                          <span className="text-xs font-medium text-center leading-tight">
                            {category.desc}
                          </span>
                          {ideaCategory === category.name && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                              <svg
                                className="w-3 h-3 text-white"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="w-full h-px bg-muted-foreground mt-2" />
                    <div className="grid gap-4 pt-2">
                      <label
                        htmlFor="title"
                        className="text-black font-semibold text-sm"
                      >
                        Content
                      </label>
                      <TextareaAutosize
                        id="title"
                        value={content}
                        className="focus:outline-none focus:ring-0 w-full text-black"
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Write your idea title here..."
                        minRows={5}
                        required
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button
                      type="button"
                      className="px-4 py-2 bg-[#f3e5ab] text-black rounded transition-colors hover:bg-[#e0c97f] disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={() => resetField()}
                    >
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button
                    type="submit"
                    className="px-4 py-2 bg-[#f3e5ab] text-black rounded transition-colors hover:bg-[#e0c97f] disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Adding..." : "Add Idea"}
                  </Button>
                </DialogFooter>
              </form>
            </div>
          </div>
          <div className={styles.addPageRight}>
            <img
              src="/ideaboard/forwardthinking.png"
              alt="Idea"
              className="w-3/4"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
