"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CircleAlert, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface GameMenuOptionProps {
  name: string;
  path: string;
  iconPath: string;
  subtitle: string;
  color: string;
  accentColor: string;
  notification: boolean;
}

export function GameMenuOption({
  name,
  path,
  iconPath,
  subtitle,
  color,
  accentColor,
  notification,
}: GameMenuOptionProps) {
  const router = useRouter();
  const [hoveredGame, setHoveredGame] = useState<string | null>(null);

  return (
    <Card
      key={name}
      className={`relative overflow-hidden bg-gray-900/50 border-2 transition-all duration-500 cursor-pointer group ${
        hoveredGame === name
          ? `border-${accentColor}-400 shadow-2xl shadow-${accentColor}-400/20 scale-105`
          : "border-gray-700 hover:border-gray-600"
      }`}
      onMouseEnter={() => setHoveredGame(name)}
      onMouseLeave={() => setHoveredGame(null)}
      onClick={() => router.push(path)}
    >
      {/* Notification Badge */}
      {notification && (
        <div className="absolute top-4 right-4 z-20">
          <div className="relative">
            {/* Pulsing Background */}
            <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75" />
            <div className="relative bg-red-600 rounded-full p-2 border-2 border-red-400 shadow-lg shadow-red-500/50">
              <CircleAlert className="w-4 h-4 text-white" />
            </div>
          </div>
          {/* Notification Text */}
          <div className="absolute top-full right-0 mt-2 bg-red-600/90 backdrop-blur-sm text-white text-xs font-mono px-2 py-1 rounded border border-red-400/50 whitespace-nowrap">
            YOU HAVE KEYS!
          </div>
        </div>
      )}

      {/* Animated Border Glow */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r ${color} blur-xl`}
        style={{ zIndex: -1 }}
      />

      {/* Card Content */}
      <div className="relative p-8 h-96 flex flex-col">
        {/* Game Icon */}
        <div
          className={`mb-6 p-4 rounded-full w-24 h-24 mx-auto relative overflow-hidden bg-gradient-to-r ${color} group-hover:animate-pulse`}
        >
          <img
            src={iconPath}
            alt={name}
            className="object-cover rounded-full"
          />
        </div>

        {/* Game Title */}
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-white mb-2 font-mono tracking-wider">
            {name}
          </h2>
        </div>

        {/* Game Description */}
        <p className="text-gray-300 text-center mb-6 flex-grow">{subtitle}</p>

        {/* Play Button */}
        <Button
          className={`w-full h-12 font-bold text-lg font-mono tracking-wider bg-gradient-to-r ${color} hover:opacity-90 border-0 text-white shadow-lg transform transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-${accentColor}-400/30`}
        >
          <Play className="w-5 h-5 mr-2" />
          PLAY
        </Button>

        {/* Scan Lines Effect */}
        <div className="absolute inset-0 pointer-events-none opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.1) 2px, rgba(255,255,255,0.1) 4px)",
              animation: "scan 2s linear infinite",
            }}
          />
        </div>
      </div>
    </Card>
  );
}
