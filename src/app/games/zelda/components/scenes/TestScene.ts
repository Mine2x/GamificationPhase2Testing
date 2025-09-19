import { Scene } from "phaser";

export default class TestScene extends Scene {
  private gridEngine: any;
  constructor() {
    super({ key: "TestScene" });
  }

  preload() {
    // Preload assets for splash and title screens
  }

  create() {
    const map = this.make.tilemap({ key: "map" });
    const tileset = map.addTilesetImage("Overworld", "tiles");
    if (!tileset) {
      throw new Error('Tileset "Overworld" could not be loaded.');
    }
    map.layers.forEach((layerData) => {
      map.createLayer(layerData.name, tileset, 0, 0);
    });

    // Create the Phaser sprite
    const heroSprite = this.add.sprite(0, 0, "hero");
    this.cameras.main.startFollow(heroSprite, true);
    this.cameras.main.setFollowOffset(-heroSprite.width, -heroSprite.height);

    // Pass that instance into gridEngine.create
    const gridEngineConfig = {
      characters: [
        {
          id: "hero",
          sprite: heroSprite,
          startPosition: { x: 5, y: 5 },
          speed: 20,
        },
      ],
    };

    this.gridEngine.create(map, gridEngineConfig);
  }

  update() {
    const cursors = this.input.keyboard
      ? this.input.keyboard.createCursorKeys()
      : null;
    if (cursors?.left.isDown) {
      this.gridEngine.move("hero", "left");
    } else if (cursors?.right.isDown) {
      this.gridEngine.move("hero", "right");
    } else if (cursors?.up.isDown) {
      this.gridEngine.move("hero", "up");
    } else if (cursors?.down.isDown) {
      this.gridEngine.move("hero", "down");
    }
  }
}
