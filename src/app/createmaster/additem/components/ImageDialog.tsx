import ServerImage from "@/components/ServerImage";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ImageDialogProps } from "../../manage-inventory/types";
import { VisuallyHidden } from "radix-ui";

export default function ImageDialog({
  isOpen,
  onClose,
  filename,
  dir,
  alt,
  refreshTrigger,
}: ImageDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl [&>button]:hidden">
        <VisuallyHidden.Root asChild>
          <div>
            <DialogTitle></DialogTitle>
            <DialogDescription>Image preview dialog</DialogDescription>
          </div>
        </VisuallyHidden.Root>
        <div className="relative w-full h-full">
          <ServerImage
            filename={filename}
            dir={dir}
            alt={alt}
            className="w-full h-full object-contain"
            refreshTrigger={refreshTrigger}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
