import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import React from "react";
import { OverridePhotoConfirmationModalProps } from "../types";

export default function ConfirmOverridePhotoDialog({
  showOverrideConfirm,
  setShowOverrideConfirm,
  confirmOverride,
}: OverridePhotoConfirmationModalProps) {
  return (
    <AlertDialog
      open={showOverrideConfirm}
      onOpenChange={setShowOverrideConfirm}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Override Photo</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to override the existing photo? All items with
            this filename will also be overwritten. This action cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={confirmOverride}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Delete Records
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
