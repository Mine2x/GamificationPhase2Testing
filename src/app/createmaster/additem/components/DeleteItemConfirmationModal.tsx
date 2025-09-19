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
import { DeleteItemConfirmationModalProps } from "../types";

function DeleteItemConfirmationModal({
  showDeleteConfirm,
  setShowDeleteConfirm,
  selectedRecords,
  confirmDelete,
}: DeleteItemConfirmationModalProps) {
  return (
    <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Records</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete {selectedRecords.size} selected
            record{selectedRecords.size === 1 ? "" : "s"}? This action cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={confirmDelete}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Delete Records
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeleteItemConfirmationModal;
