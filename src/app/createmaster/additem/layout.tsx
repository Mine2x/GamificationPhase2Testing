import { getIsSystemAdmin } from "@/lib/session";
import { redirect } from "next/navigation";
import React from "react";
import { createPathName } from "../components/CreateMasterClient";

export default async function AddItemPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await getIsSystemAdmin())) {
    redirect(`${createPathName}`);
  }
  return <>{children}</>;
}
