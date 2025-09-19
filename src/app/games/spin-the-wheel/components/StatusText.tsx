import React from "react";
import { useSpinData } from "./SpinContextProvider";

function StatusText({
  spinning,
  winnerIndex,
}: {
  spinning: boolean;
  winnerIndex: number | null;
}) {
  const { datasetValues } = useSpinData();
  return (
    <>
      {/* Casino-style status text */}
      <div className="relative z-20 text-center mb-16 px-2">
        <div className="relative">
          {/* Text glow background */}
          <div className="absolute inset-0 blur-lg">
            <div
              className={`text-3xl font-black bg-gradient-to-r from-yellow-400 via-red-500 to-purple-400 text-black bg-clip-text ${
                spinning ? "animate-pulse" : ""
              }`}
            >
              {!spinning && winnerIndex === null && "🎰 SPIN TO WIN! 🎰"}
              {spinning && winnerIndex === null && "🎲 SPINNING... 🎲"}
              {!spinning &&
                winnerIndex !== null &&
                datasetValues[winnerIndex].type !== "EMPTY" && (
                  <div>
                    <p>
                      🏆 YOU WON: {datasetValues[winnerIndex].winningText}! 🏆
                    </p>
                    <p className="text-[1.2rem]">
                      {datasetValues[winnerIndex].winningSubtitle}
                    </p>
                  </div>
                )}
              {!spinning &&
                winnerIndex !== null &&
                datasetValues[winnerIndex].type === "EMPTY" &&
                `${datasetValues[winnerIndex].winningText}`}
            </div>
          </div>
          {/* Main text */}
          <div
            className={`relative text-3xl font-black bg-gradient-to-r from-yellow-400 via-red-500 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_0_1.25rem_rgba(255,215,0,1)] ${
              spinning ? "animate-pulse" : ""
            }`}
          >
            {!spinning && winnerIndex === null && "🎰 SPIN TO WIN! 🎰"}
            {spinning && winnerIndex === null && "🎲 SPINNING... 🎲"}
            {!spinning &&
              winnerIndex !== null &&
              datasetValues[winnerIndex].type !== "EMPTY" && (
                <div>
                  <p>🏆 YOU WON: {datasetValues[winnerIndex].winningText} 🏆</p>
                  <p className="text-[1.2rem]">
                    {datasetValues[winnerIndex].winningSubtitle}
                  </p>
                </div>
              )}
            {!spinning &&
              winnerIndex !== null &&
              datasetValues[winnerIndex].type === "EMPTY" &&
              `${datasetValues[winnerIndex].winningText}`}
          </div>
        </div>
      </div>
    </>
  );
}

export default StatusText;
