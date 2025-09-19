import { getIsAdmin } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function CreateMasterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await getIsAdmin())) {
    redirect("/");
  }
  return <>{children}</>;
}
