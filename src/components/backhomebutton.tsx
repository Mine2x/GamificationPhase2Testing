"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

export default function BackHomeButton({ className }: { className?: string }) {
  const router = useRouter();

  return (
    <Button
      onClick={() => router.push("/")}
      variant="outline"
      className={className}
    >
      <Home className="mr-2 h-4 w-4" />
      Home
    </Button>
  );
}
