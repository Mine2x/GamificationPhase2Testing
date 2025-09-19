"use client";

import React, { useEffect, useRef } from "react";
import * as Phaser from "phaser";
import GridEngine from "grid-engine";
import Preloader from "./scenes/Preloader";
import TestScene from "./scenes/TestScene";

export default function Game() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;

    // Wipe out any old canvas left behind
    parent.innerHTML = "";

    // Create the Phaser game, mounting into our div
    const phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: 400,
      height: 300,
      pixelArt: true,
      scale: { zoom: 2 },
      backgroundColor: "#000",
      scene: [Preloader, TestScene],
      physics: {
        default: "arcade",
        arcade: { debug: process.env.NEXT_PUBLIC_APP_ENV === "development" },
      },
      plugins: {
        scene: [
          { key: "gridEngine", plugin: GridEngine, mapping: "gridEngine" },
        ],
      },
    });

    // On unmount (or before StrictMode remount), destroy the old game
    return () => {
      phaserGame.destroy(true);
    };
  }, []);

  // we render an empty div, Phaser will append its <canvas> here
  return (
    <div
      ref={containerRef}
      style={{ width: 400 * 2 /* because zoom=2 */, height: 300 * 2 }}
    />
  );
}
