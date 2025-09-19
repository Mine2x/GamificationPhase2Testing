"use client";

import { useEffect, useState, useRef } from "react";
import { Chart as ChartJS, ArcElement, Tooltip } from "chart.js";
import Confetti from "react-confetti";
import { Doughnut } from "react-chartjs-2";
import { Button } from "@/components/ui/button";
import { sliceIconPlugin } from "./SliceIconPlugin";
import { toast } from "sonner";
import StatusText from "./StatusText";
import { useSpinData } from "./SpinContextProvider";
import CustomSpinner from "@/components/customspinner";
import { gameBgColor } from "../../types";

// Register ChartJS bits
ChartJS.register(ArcElement, Tooltip, sliceIconPlugin);

export default function SpinCircle() {
  // Fix hydration issue
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const { datasetValues, sliceIcons } = useSpinData();
  const chartRef = useRef<ChartJS<"doughnut"> | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const [wheelBounds, setWheelBounds] = useState({ width: 0, height: 0 });

  const [spinKeys, setSpinKeys] = useState<number>(0);
  const [spinning, setSpinning] = useState(false);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [randomRotation, setRandomRotation] = useState(0);
  const [disabled, setDisabled] = useState(false);

  // Calculate the bounds of the wheel for confetti
  // Fetch spin keys on mount
  useEffect(() => {
    async function fetchSpinKeys() {
      const resp = await fetch(`/api/games/spin-the-wheel`, {
        method: "GET",
      });
      if (resp.ok) {
        const data = await resp.json();
        setSpinKeys(data.spinKeys);
      }
    }

    function measure() {
      if (wheelRef.current) {
        const { width, height } = wheelRef.current.getBoundingClientRect();
        setWheelBounds({ width, height });
      }
    }

    fetchSpinKeys();
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // use datasetValues to create data to put into Doughnut chart
  const data = {
    datasets: [
      {
        data: datasetValues.map((i) => i.value),
        backgroundColor: datasetValues.map((i) => i.color),
        borderColor: "#FFD700",
        borderWidth: 3,
        cutout: "10%",
        rotation: randomRotation,
      },
    ],
    hoverOffset: 8,
  };

  // Tell ChartJS to rerender with the new rotation
  function Rotation(spinDuration: number) {
    const chart = chartRef.current;
    if (chart) {
      chart.options.animation = {
        duration: spinDuration,
        easing: "easeOutCubic",
      };
      chart.update();
    }
  }

  // When `spinning` flips to true,
  // 1. Call api to check for spin keys
  // 2. If sufficient spin keys, launch one spin + schedule the result
  useEffect(() => {
    if (!spinning) return;

    setWinnerIndex(null);

    const spin = async () => {
      // Update result variable
      let result;

      try {
        const resp = await fetch(`/api/games/spin-the-wheel`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });

        if (!resp.ok) {
          // Alert user if something failed, e.g. not enough spin coins
          const errorData = await resp.json();
          toast.error("Failed to spin the wheel: " + errorData.error);
          throw new Error("Failed to spin the wheel");
        }

        result = await resp.json();
      } catch (err: any) {
        console.error("Spin failed:", err);
        setSpinning(false);
        setDisabled(false);
        return;
      }

      const segments = datasetValues.length;
      const chosenIdx = result.winnerIndex;
      const sliceAngle = 360 / segments;
      const withinSlice = (Math.random() * 0.8 + 0.1) * sliceAngle;
      const sliceCenter = chosenIdx * sliceAngle + withinSlice;

      // Calculate the new rotation angle
      const SPINS = 15;
      const newRot =
        randomRotation - (randomRotation % 360) + SPINS * 360 - sliceCenter;

      // If returned result from api is ok, update balance and animate
      setSpinKeys(result.remainingSpinKeyQty);
      setRandomRotation(newRot);

      // Set spin duration
      const spinDuration = SPINS * 300;
      Rotation(spinDuration);
      const handle = window.setTimeout(() => {
        setWinnerIndex(chosenIdx);
        setSpinning(false);
        setDisabled(false);
      }, spinDuration);

      return () => window.clearTimeout(handle);
    };

    spin();
  }, [spinning]);

  // Click handler for your button
  function handleSpin() {
    if (disabled || spinning) return;
    setDisabled(true);
    setSpinning(true);
  }

  if (!hasMounted) {
    return (
      <div className="w-80 h-80 bg-gray-200 animate-pulse rounded-full"></div>
    );
  }

  return (
    <div className="min-h-screen min-w-screen bg-black relative overflow-hidden flex flex-col items-center justify-center p-4">
      {/* Animated background with casino lights */}
      <div className={gameBgColor}></div>

      {/* Floating casino symbols */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-2.5 left-2.5 text-6xl animate-pulse opacity-30">
          💎
        </div>
        <div className="absolute top-2.5 right-2.5 text-6xl animate-pulse opacity-30">
          👾
        </div>
        <div className="absolute bottom-5 left-2.5 text-6xl animate-pulse opacity-30">
          🍀
        </div>
        <div className="absolute bottom-5 right-2.5 text-6xl animate-pulse opacity-30">
          💰
        </div>
        <div className="absolute top-1/2 left-2.5 text-4xl animate-pulse opacity-30">
          ⭐
        </div>
        <div className="absolute top-1/2 right-2.5 text-4xl animate-pulse opacity-30">
          ✨
        </div>
        <div className="absolute top-5 left-1/2 text-4xl animate-pulse opacity-30">
          🎮
        </div>
        <div className="absolute bottom-8 left-1/2 text-4xl animate-pulse opacity-30">
          🃏
        </div>
      </div>

      <div className="flex gap-30 items-center justify-center">
        <div className="flex flex-col gap-6">
          <StatusText spinning={spinning} winnerIndex={winnerIndex} />
          {/* Spin button */}
          <div className="flex flex-col items-center gap-2 z-10">
            <div className="relative z-20">
              {/* Button outer glow */}
              <div className="absolute inset-0 bg-gradient-conic from-yellow-400 via-blue-500 to-yellow-400 rounded-xl blur-2xl opacity-75 animate-pulse scale-110"></div>

              {/* Button inner effects */}
              <div className="relative">
                <Button
                  onClick={handleSpin}
                  disabled={disabled || spinning || spinKeys <= 0}
                  className="relative px-6 py-3 md:px-12 md:py-6 text-lg md:text-2xl font-black bg-gradient-to-r from-yellow-500 via-red-600 to-purple-700 hover:cursor-pointer hover:from-yellow-400 hover:via-red-500 hover:to-purple-400 text-white border-4 border-yellow-400 shadow-[0_0_40px_rgba(255,215,0,0.8),inset_0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,215,0,1),inset_0_0_30px_rgba(255,255,255,0.3)] transform hover:scale-110 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 rounded-xl"
                >
                  <div className="relative flex items-center gap-2 md:gap-3">
                    {spinning ? (
                      <>
                        <span className="text-3xl animate-spin">👾</span>
                        <span className="animate-pulse">SPINNING...</span>
                      </>
                    ) : disabled ? (
                      <>
                        <span className="text-3xl animate-pulse">⏰</span>
                        <span>COOLDOWN...</span>
                      </>
                    ) : (
                      <>
                        <span className="text-3xl animate-bounce">🎮</span>
                        <span>SPIN THE WHEEL!</span>
                        <span className="text-3xl animate-bounce">🎮</span>
                      </>
                    )}
                  </div>
                </Button>

                {/* Button sparkles */}
                {!disabled && !spinning && (
                  <div className="absolute inset-0 pointer-events-none">
                    {[...Array(8)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute w-1 h-1 bg-white rounded-full animate-ping"
                        style={{
                          top: `${20 + Math.random() * 60}%`,
                          left: `${10 + Math.random() * 80}%`,
                          animationDelay: `${Math.random() * 2}s`,
                        }}
                      ></div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="text-[1.2rem] font-bold text-yellow-300 flex items-center gap-2">
              <span>🔑</span>
              {spinning ? (
                <CustomSpinner size={20} className="!text-yellow-300" />
              ) : (
                <span>{spinKeys}</span>
              )}
              <span>Spin Key{spinKeys === 1 ? "" : "s"} Left</span>
            </div>
          </div>
        </div>
        <div className="w-full h-full" ref={wheelRef}>
          {/* Centered wheel and rings container */}
          <div className="relative w-[30vw] h-[30vw] flex items-center justify-center">
            {/* Enhanced confetti */}
            {!spinning &&
              winnerIndex !== null &&
              datasetValues[winnerIndex].type != "EMPTY" && (
                <>
                  <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-30">
                    <Confetti
                      width={wheelBounds.width}
                      height={wheelBounds.height}
                      numberOfPieces={500}
                      recycle={false}
                      gravity={0.2}
                      colors={[
                        "#FFD700",
                        "#FF6B6B",
                        "#4ECDC4",
                        "#45B7D1",
                        "#96CEB4",
                        "#FFEAA7",
                        "#FF7675",
                        "#74B9FF",
                      ]}
                      style={{
                        position: "absolute",
                        top: "-2rem",
                        left: "-3rem",
                      }}
                    />
                  </div>
                  {/* Additional sparkle effect */}
                  <div className="absolute inset-0 pointer-events-none">
                    {[...Array(20)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-ping"
                        style={{
                          top: `${Math.random() * 100}%`,
                          left: `${Math.random() * 100}%`,
                          animationDelay: `${Math.random() * 2}s`,
                        }}
                      ></div>
                    ))}
                  </div>
                </>
              )}
            {/* Multiple rotating light rings centered with wheel */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[40vw] h-[40vw]  rounded-full border-4 border-dashed border-yellow-400/50 animate-spin [animation-duration:20s]"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[38vw] h-[38vw]  rounded-full border-4 border-dashed border-red-500/50 animate-spin [animation-duration:40s] [animation-direction:reverse]"></div>

            {/* Main casino glow effect centered with wheel */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw]  bg-gradient-conic from-yellow-400 via-blue-500 to-yellow-400 rounded-full blur-3xl opacity-30 animate-pulse"></div>

            {/* Neon border rings centered with wheel */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[36vw] h-[36vw]  rounded-full border-4 border-yellow-400 shadow-[0_0_2.5rem_#FFD700,inset_0_0_2.5rem_#FFD700] animate-pulse"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[34vw] h-[34vw] rounded-full border-2 border-red-500 shadow-[0_0_1.875rem_#FF0000,inset_0_0_1.875rem_#FF0000] animate-pulse delay-1000"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[32vw] h-[32vw] rounded-full border border-purple-400 shadow-[0_0_1.25rem_#8B5CF6,inset_0_0_1.25rem_#8B5CF6] animate-pulse delay-1000"></div>

            {/* Wheel container */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full">
              {/* Wheel inner glow */}
              <div className="absolute inset-0 rounded-full bg-gradient-conic from-yellow-400/40 to-yellow-400/40 blur-2xl animate-pulse"></div>
              <div className="absolute inset-0 rounded-full bg-gradient-conic from-yellow-400/40 to-yellow-400/40 blur-2xl animate-pulse"></div>
              {/* Chart.js wheel */}
              <div className="relative w-full h-full">
                <Doughnut
                  data={data}
                  options={{
                    plugins: {
                      legend: { display: false },
                      tooltip: { enabled: false },
                      sliceIconPlugin: { datasetValues, sliceIcons },
                    },
                    elements: {
                      arc: {
                        borderWidth: 4,
                      },
                    },
                    responsive: true,
                    maintainAspectRatio: true,
                  }}
                  ref={chartRef}
                />
              </div>

              <div className="absolute rotate-180 left-1/2 top-0 transform -translate-x-1/2 -translate-y-1/2 z-30">
                {/* Arrow outer glow */}
                <div className="absolute inset-0 blur-lg scale-150">
                  <svg
                    className="h-6 w-6 md:h-10 md:w-10 text-white-400"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <polygon points="12 2 22 22 2 22"></polygon>
                  </svg>
                </div>
                {/* Arrow inner glow */}
                <div className="absolute inset-0 blur-sm scale-125">
                  <svg
                    className="h-6 w-6 md:h-10 md:w-10 text-white-300"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <polygon points="12 2 22 22 2 22"></polygon>
                  </svg>
                </div>
                {/* Main arrow */}
                <svg
                  className="relative h-6 w-6 md:h-10 md:w-10 text-white drop-shadow-[0_0_15px_rgba(255,215,0,1)]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <polygon points="12 2 22 22 2 22"></polygon>
                </svg>
              </div>

              {/* Enhanced center hub */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -z-20">
                {/* Sunburst rays - positioned behind the hub */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[300vw] h-[300vw] sunburst-rays z-10"></div>
                {/* Hub glow */}
                <div className="absolute inset-0 w-6 h-6 md:w-12 md:h-12 bg-yellow-400 rounded-full blur-lg animate-pulse"></div>
                {/* Main hub */}
                <div className="relative w-5 h-5 md:w-10 md:h-10 bg-gradient-to-br from-yellow-300 to-yellow-600 rounded-full border-4 border-yellow-200 shadow-[0_0_25px_rgba(255,215,0,0.8)]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
