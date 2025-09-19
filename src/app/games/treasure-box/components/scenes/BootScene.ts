import * as Phaser from "phaser";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }

  preload() {
    // Load assets
    this.load.image(
      "treasure_room",
      "/gameAssets/treasure-box/treasure_room.jpg"
    );
    this.load.image("key_cursor", "/gameAssets/treasure-box/key_cursor.png");
    this.load.image("box_closed", "/gameAssets/treasure-box/box_closed.png");
    this.load.image("box_open", "/gameAssets/treasure-box/box_open.png");
    this.load.image("aura", "/gameAssets/treasure-box/aura.png");
    this.load.image("particle", "/gameAssets/treasure-box/particle.png");
  }

  create() {
    this.scene.start("Game");
  }
}
