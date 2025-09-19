import React from "react";
import SpinCircle from "./components/SpinCircle";
import BackHomeButton from "@/components/backhomebutton";
import { getRequiredSession } from "@/lib/session";
import BackButton from "@/components/BackButton";
import { buildSpinData } from "./components/spinData";
import { SpinDataProvider } from "./components/SpinContextProvider";
import { buildSliceIcons } from "./components/SliceIcons";

async function SpinTheWheelPage() {
  const session = await getRequiredSession();
  const { datasetValues, cumulativeWeights } = await buildSpinData();
  const sliceIcons = await buildSliceIcons();

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500">You must be logged in to play this game.</p>
      </div>
    );
  }

  return (
    <SpinDataProvider data={{ datasetValues, cumulativeWeights, sliceIcons }}>
      <div className="relative min-h-screen">
        <div className="absolute top-4 left-0 right-0 z-10 flex flex-col gap-4 px-4 w-36">
          <BackButton />
          <BackHomeButton />
        </div>
        <div className="flex items-center justify-center min-h-screen">
          <SpinCircle />
        </div>
      </div>
    </SpinDataProvider>
  );
}

export default SpinTheWheelPage;
