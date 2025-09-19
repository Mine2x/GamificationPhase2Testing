'use client';

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function BackCreateMasterButton() {
  const router = useRouter();
  
  return (
    <Button onClick={() => router.push("/createmaster")} variant="outline" className="mb-4">
      <ArrowLeft className="mr-2 h-4 w-4" />
      Back
    </Button>
  );
}
