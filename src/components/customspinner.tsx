import { cn } from "@/lib/utils";
import { LoaderIcon } from "lucide-react";
import React from "react";

function CustomSpinner({
  className,
  size,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <LoaderIcon
      className={cn("animate-spin text-white", className)}
      size={size || 48}
    />
  );
}

export default CustomSpinner;
