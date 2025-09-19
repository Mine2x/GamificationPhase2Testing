import { ImageIcon, Upload, X } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Item } from "@/types/item";
import ServerImage from "./ServerImage";

export default function ItemPhotoUpload({
  value,
  onChange,
  existingImageUrl,
  onRemoveExisting,
  item,
  disabled,
}: {
  value?: File;
  onChange: (file?: File) => void;
  existingImageUrl: string | null;
  onRemoveExisting: () => void;
  item?: Item;
  disabled?: boolean;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [imageVersion, setImageVersion] = useState<number | undefined>(
    undefined
  );

  useEffect(() => {
    if (value) {
      const objectUrl = URL.createObjectURL(value);
      setPreview(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setPreview(null);
    }
  }, [value]);

  useEffect(() => {
    if (existingImageUrl) setImageVersion(Date.now());
  }, [existingImageUrl]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        onChange(file);
        setImageVersion(Date.now());
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith("image/")) {
        onChange(file);
        setImageVersion(Date.now());
      }
    }
  };

  const removePhoto = () => {
    onChange(undefined);
    setPreview(null);
    setImageVersion(Date.now());

    // If there's an existing image and a handler provided, call it
    if (existingImageUrl && !preview && onRemoveExisting) {
      onRemoveExisting();
    }
  };

  // Only display existing image if we have it and no new preview
  const displayImage = preview || existingImageUrl;

  return (
    <div className="space-y-4">
      <div
        className={cn(
          "relative border-2 border-dashed rounded-lg p-6 transition-colors",
          dragActive ? "border-primary bg-primary/5" : "border-gray-300",
          "hover:border-gray-400"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={disabled}
        />

        {displayImage ? (
          <div className="relative">
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                className="max-w-full max-h-48 mx-auto rounded-lg object-cover"
              />
            ) : (
              <ServerImage
                filename={displayImage}
                dir="items"
                alt="Current image"
                className="max-w-full max-h-48 mx-auto rounded-lg object-cover"
                refreshTrigger={imageVersion} // Always show fresh image in edit dialog
              />
            )}
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="absolute top-0 right-0"
              onClick={removePhoto}
              disabled={disabled}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="text-center">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <div className="mt-4">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Click to upload</span> or drag and
                drop
              </p>
              <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
            </div>
          </div>
        )}
      </div>

      {displayImage && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <ImageIcon className="h-4 w-4" />
          <span>{value ? value.name : "Current image"}</span>
        </div>
      )}
    </div>
  );
}
