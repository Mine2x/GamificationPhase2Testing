import { Scene } from "phaser";

export default class Preloader extends Scene {
  constructor() {
    super({ key: "Preloader" });
  }

  preload() {
    this.load.image("tiles", "/gameAssets/zelda/Overworld.png");
    this.load.tilemapTiledJSON("map", "/gameAssets/zelda/map.json");
    this.load.spritesheet("hero", "/gameAssets/zelda/character.png", {
      frameWidth: 16,
      frameHeight: 32,
    });
  }

  create() {
    this.scene.start("TestScene");
  }
}
