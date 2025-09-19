"use client";

import React from "react";
import { SessionProvider } from "next-auth/react";

interface SessionProviderClientProps {
  session: any;
  children: React.ReactNode;
}

export default function SessionProviderClient({
  session,
  children,
}: SessionProviderClientProps) {
  return (
    <SessionProvider
      session={session}
      refetchOnWindowFocus={false}
      refetchInterval={0}
    >
      {children}
    </SessionProvider>
  );
}
