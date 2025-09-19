import BackButton from "@/components/BackButton";
import React from "react";
import ViewPerformanceClient from "./components/ViewPerformanceClient";
import { getRequiredSession } from "@/lib/session";

async function ViewPerformancePage() {
  const session = await getRequiredSession();
  return (
    <div className="min-h-screen flex flex-col overflow-hidden">
      {/* BackButton */}
      <div className="flex w-full p-8">
        <div className="flex-1 flex items-start">
          <BackButton />
        </div>
      </div>

      <ViewPerformanceClient session={session} />
    </div>
  );
}

export default ViewPerformancePage;
