"use client";
import { ConstantsContext } from "./ConstantsContext";

export default function ConstantsProviderClient({
  value,
  children,
}: {
  value: any;
  children: React.ReactNode;
}) {
  return (
    <ConstantsContext.Provider value={value}>
      {children}
    </ConstantsContext.Provider>
  );
}
