"use client";

import dynamic from "next/dynamic";

// Dynamically import the Game component so it only runs in the browser
const GameNoSSR = dynamic(() => import("@/app/games/zelda/components/Game"), {
  ssr: false,
});

export default function GamePage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <GameNoSSR />
    </div>
  );
}
