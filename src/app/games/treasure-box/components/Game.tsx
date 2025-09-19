"use client";

import * as Phaser from "phaser";
import { useEffect, useRef } from "react";
import { BootScene } from "./scenes/BootScene";
import { GameScene } from "./scenes/GameScene";

interface PhaserGameProps {
  onGameOver: (prize: string) => void;
  startSignal: boolean;
}

export function Game({ onGameOver, startSignal }: PhaserGameProps) {
  const gameRef = useRef<Phaser.Game | null>(null);
  const gameContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && gameContainerRef.current) {
      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        width: 1400,
        height: 600,
        parent: gameContainerRef.current,
        backgroundColor: "#1a1a1a",
        scene: [BootScene, GameScene],
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
      };

      // Create a new game instance
      gameRef.current = new Phaser.Game(config);

      // Pass the onGameOver callback to the game scenes via the registry
      gameRef.current.registry.set("onGameOver", onGameOver);
    }

    // Cleanup function to destroy the game instance on component unmount
    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, []); // Re-run effect if onGameOver changes

  useEffect(() => {
    if (!startSignal || !gameRef.current) return;

    const mgr = gameRef.current.scene;
    let scene = mgr.getScene("Game") as GameScene | null;

    // Scene might have been removed — add/start it again
    if (!scene) {
      mgr.add("Game", GameScene, true, { onGameOver });
      scene = mgr.getScene("Game") as GameScene;
    }

    // emit safely
    scene?.events.emit("game:start");
  }, [startSignal, onGameOver]);

  return (
    <div
      ref={gameContainerRef}
      className="phaser-container rounded-lg overflow-hidden"
    />
  );
}
