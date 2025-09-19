import BackButton from "@/components/BackButton";
import React from "react";
import ConstantsCard from "./components/ConstantsCard";
import { getSystemConstants } from "@/lib/constants";
import { getIsSystemAdmin, getRequiredSession } from "@/lib/session";
import { ConstantInfo } from "@/types/constant";

async function ManageSystemSettingsPage() {
  const allConstants = await getSystemConstants(true);
  const session = await getRequiredSession();
  const isSystemAdmin = await getIsSystemAdmin();
  const constants = Object.fromEntries(
    Object.entries(allConstants).filter(([_, info]: [string, ConstantInfo]) => {
      if (info.protected || !info.isActive) {
        return (
          session?.user?.role === allConstants.ROLE_MAP_SYSTEM_ADMIN.value &&
          !info.isFallback
        );
      }
      return !info.isFallback; // Keep all unprotected constants as long as they are not fallbacks
    })
  );

  // Sort constants by key for consistent rendering
  const constantsSorted = Object.fromEntries(
    Object.entries(constants).sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
  );

  return (
    <div className="min-h-screen p-12 flex flex-col gap-12">
      <div className="max-w-5xl mx-auto w-full flex flex-col gap-4">
        <div className="mb-4">
          <BackButton />
        </div>
        <div className="max-w-5xl mx-auto w-full flex flex-col gap-8">
          <section id="manage-constants">
            <ConstantsCard
              isSystemAdmin={isSystemAdmin}
              initialConstants={constantsSorted}
            />
          </section>
        </div>
      </div>
    </div>
  );
}

export default ManageSystemSettingsPage;
