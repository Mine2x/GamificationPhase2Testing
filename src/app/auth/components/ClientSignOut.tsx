"use client";

import { Button } from "@/components/ui/button";
import { NEXTAUTH_URL } from "@/lib/constants";
import { signOut } from "next-auth/react";
import React from "react";

interface ClientSignOutProps {
  className?: string;
}

export default function ClientSignOut({ className }: ClientSignOutProps) {
  return (
    <Button
      className={className}
      onClick={() => {
        signOut({ callbackUrl: `${NEXTAUTH_URL}/auth/signin` });
      }}
    >
      Sign Out
    </Button>
  );
}
