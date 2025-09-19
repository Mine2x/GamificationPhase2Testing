"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import dynamic from "next/dynamic";
import React from "react";
import { gameBgColor } from "../../types";

const Game = dynamic(
  () =>
    import("@/app/games/treasure-box/components/Game").then((mod) => mod.Game),
  { ssr: false }
);

export default function TreasureChests({
  treasureKeys,
}: {
  treasureKeys: number;
}) {
  // Use a key to force re-mounting of the PhaserGame component
  const [gameKey, setGameKey] = useState(0);
  const [numTreasureKey, setNumTreasureKey] = useState(treasureKeys);
  const [started, setStarted] = useState(false);
  const [buttonText, setButtonText] = useState(
    numTreasureKey <= 0 ? "OUT OF KEYS" : "REVEAL CHESTS"
  );

  // handle prize output
  const handleGameOver = (wonPrize: string) => {
    setButtonText("PLAY AGAIN");
    setNumTreasureKey(numTreasureKey - 1);
    setBusy(false);
  };

  // handle button press
  const handlePlayAgain = () => {
    setGameKey((prevKey) => prevKey + 1);
    setButtonText("REVEAL CHESTS");
    setBusy(false);
  };

  const lock = React.useRef(false);
  const [busy, setBusy] = React.useState(false);
  const handleClick = () => {
    if (lock.current) return; // ignore extra clicks immediately
    lock.current = true; // lock synchronously
    setBusy(true); // visual feedback

    try {
      if (!started) {
        setStarted(true);
        setButtonText("CHESTS REVEALED");
      } else {
        setStarted(false);
        handlePlayAgain();
      }
    } finally {
      lock.current = false;
    }
  };

  return (
    <Card
      className={`flex flex-col min-h-screen w-full rounded-none border-none shadow-lg ${gameBgColor}`}
    >
      {/* Background */}
      {/* <div className={`${gameBgColor}`}></div> */}
      <CardHeader className="flex-none text-center">
        <CardTitle className="text-3xl font-black bg-gradient-to-r from-yellow-400 via-red-500 to-purple-400 bg-clip-text text-transparent">
          Treasure Chest Game!
        </CardTitle>
        <div className="mt-2 text-[1.2rem] font-bold text-yellow-300 flex justify-center items-center gap-2">
          <span>
            🔑 {numTreasureKey} Treasure Key{numTreasureKey === 1 ? "" : "s"}{" "}
            Left
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 min-h-0 overflow-hidden justify-center items-center">
        {/* When the key changes, React unmounts the old component and
            mounts a new one, effectively resetting the Phaser game.*/}
        <div id="game-container" className="w-full h-full">
          <Game
            key={gameKey}
            startSignal={started}
            onGameOver={handleGameOver}
          />
        </div>
      </CardContent>
      <CardFooter className="flex-none flex flex-col items-center justify-center gap-4 pt-6 relative">
        {/* Button outer glow */}
        <div
          className="absolute inset-0 bg-gradient-conic from-yellow-400 via-blue-500 to-yellow-400 
        rounded-xl blur-2xl opacity-75 animate-pulse scale-110"
        ></div>
        <div className="relative">
          {/* Button inner effects */}
          <Button
            onClick={handleClick}
            disabled={busy || numTreasureKey <= 0}
            className="disabled:pointer-events-none relative px-6 py-3 md:px-12 md:py-6 text-lg md:text-2xl font-black 
            bg-gradient-to-r from-yellow-500 via-red-600 to-purple-700 
            hover:cursor-pointer hover:from-yellow-400 hover:via-red-500 hover:to-purple-400 
            text-white border-4 border-yellow-400 
            shadow-[0_0_40px_rgba(255,215,0,0.8),inset_0_0_20px_rgba(255,255,255,0.2)] 
            hover:shadow-[0_0_60px_rgba(255,215,0,1),inset_0_0_30px_rgba(255,255,255,0.3)] 
            transform hover:scale-110 transition-all duration-300 disabled:opacity-50 
            disabled:cursor-not-allowed disabled:hover:scale-100 rounded-xl"
          >
            <>
              <span className="text-3xl animate-bounce">🪙</span>
              <span className="animate-pulse">{buttonText}</span>
              <span className="text-3xl animate-bounce">🪙</span>
            </>
          </Button>
          {/* Button sparkles */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-white rounded-full animate-ping"
                style={{
                  top: `${10 + Math.random() * 80}%`,
                  left: `${10 + Math.random() * 80}%`,
                  animationDelay: `${Math.random() * 2}s`,
                }}
              ></div>
            ))}
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
