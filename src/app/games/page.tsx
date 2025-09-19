import BackHomeButton from "@/components/backhomebutton";
import React from "react";
import { GameMenuOption } from "./GameMenuOption";
import { getGameKeys } from "@/lib/serverUtils";

async function GamesMenuPage() {
  const { spinKeys, treasureKeys } = await getGameKeys();
  const games = [
    {
      name: "Spin the Wheel",
      path: "/games/spin-the-wheel",
      iconPath: "/gameAssets/icons/spin-the-wheel.jpg",
      subtitle: "Spin the wheel for a chance to win prizes",
      color: "from-cyan-500 to-blue-600",
      accentColor: "cyan",
      notification: spinKeys > 0,
    },
    {
      name: "Treasure Box",
      path: "/games/treasure-box",
      iconPath: "/gameAssets/icons/treasure-box.jpg",
      subtitle: "Open treasure boxes if you are a top performer",
      color: "from-pink-500 to-purple-600",
      accentColor: "pink",
      notification: treasureKeys > 0,
    },
    // {
    //   name: "Zelda",
    //   path: "/games/zelda",
    //   iconPath: "/gameAssets/icons/zelda.jpg",
    // },
  ];

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Animated Background Grid */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 via-purple-900/20 to-pink-900/20" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: "50px 50px",
            animation: "grid-move 20s linear infinite",
          }}
        />
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400 rounded-full opacity-60"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      <div className="absolute top-4 left-0 right-0 z-20 flex justify-between px-4 w-full">
        <BackHomeButton />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-6xl md:text-8xl font-bold bg-gradient-to-r from-cyan-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-4">
            PLAY & WIN!
          </h1>
          <div className="w-32 h-1 bg-gradient-to-r from-cyan-400 to-pink-400 mx-auto mb-6" />
          <p className="text-gray-400 text-xl font-mono">CHOOSE A GAME</p>
        </div>

        {/* Games Menu */}
        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {games.map((game, index) => (
            <GameMenuOption
              key={index}
              name={game.name}
              path={game.path}
              iconPath={game.iconPath}
              subtitle={game.subtitle}
              color={game.color}
              accentColor={game.accentColor}
              notification={game.notification}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default GamesMenuPage;
