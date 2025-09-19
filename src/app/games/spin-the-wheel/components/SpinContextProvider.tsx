"use client";

import React, { createContext, JSX, useContext } from "react";
import { SliceDatum } from "./spinData";

const SpinDataContext = createContext<{
  datasetValues: SliceDatum[];
  cumulativeWeights: number[];
  sliceIcons: Record<string, JSX.Element>;
}>({ datasetValues: [], cumulativeWeights: [], sliceIcons: {} });

export function SpinDataProvider({
  children,
  data,
}: {
  children: React.ReactNode;
  data: {
    datasetValues: SliceDatum[];
    cumulativeWeights: number[];
    sliceIcons: Record<string, JSX.Element>;
  };
}) {
  return (
    <SpinDataContext.Provider value={data}>{children}</SpinDataContext.Provider>
  );
}

export function useSpinData() {
  return useContext(SpinDataContext);
}
