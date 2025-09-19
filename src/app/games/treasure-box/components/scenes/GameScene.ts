import * as Phaser from "phaser";

export class GameScene extends Phaser.Scene {
  private started = false;
  private keyCursor!: Phaser.GameObjects.Image;
  private boxes: Phaser.GameObjects.Sprite[] = [];
  private boxesContainer!: Phaser.GameObjects.Container;
  private canChoose = true;
  private statusText!: Phaser.GameObjects.Text;

  constructor() {
    super("Game");
  }

  create(data: { onGameOver?: (prize: string) => void } = {}) {
    // key as cursor
    this.input.setDefaultCursor("none");

    this.keyCursor = this.add
      .image(0, 0, "key_cursor")
      .setOrigin(0.5)
      .setDepth(1000)
      .setScale(0.1);

    // move it each frame
    this.input.on("pointermove", (p: any) => {
      this.keyCursor.setPosition(p.worldX, p.worldY);
    });

    // hide when the real mouse leaves the canvas
    this.input.on(Phaser.Input.Events.GAME_OUT, () => {
      this.keyCursor.setVisible(false);
      this.input.setDefaultCursor("auto"); // show normal cursor outside
    });

    // show again when it comes back
    this.input.on(Phaser.Input.Events.GAME_OVER, () => {
      this.keyCursor.setVisible(true);
      this.input.setDefaultCursor("none");
    });

    // bg
    const bg = this.add.image(0, 0, "treasure_room").setOrigin(0, 0);

    // Optional: scale to fit the whole game area
    bg.displayWidth = Number(this.sys.game.config.width);
    bg.displayHeight = Number(this.sys.game.config.height);

    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;

    // store callback
    if (data.onGameOver) this.registry.set("onGameOver", data.onGameOver);

    // container for boxes, hidden at first
    this.boxesContainer = this.add.container();
    this.boxesContainer.setVisible(false);

    // wait for React
    this.events.once("game:start", this.startGame, this);
  }

  private startGame() {
    if (this.started) return;
    this.started = true;

    this.buildBoxes();
    this.boxesContainer.setVisible(true);
    this.statusText.setText("Choose a box!");
    this.canChoose = true;
  }

  private buildBoxes() {
    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;

    this.statusText = this.add
      .text(centerX, 50, "Choose a box!", {
        fontSize: "32px",
        color: "#ffffff",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    const boxKeys = [0, 1, 2];
    const spacing = 360;

    boxKeys.forEach((key, index) => {
      const x = centerX + (index - 1) * spacing;
      const box = this.add.sprite(x, centerY, "box_closed");
      //.setInteractive({ cursor: "pointer" });
      box.setData("index", index);
      this.boxes.push(box);

      box.setInteractive();
      const originalX = box.x;
      const originalY = box.y;

      const glow = this.add
        .image(box.x, box.y, "aura")
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0) // start hidden
        .setScale(1);

      this.children.moveBelow(glow, box);

      box.on("pointerdown", () => {
        if (this.canChoose) {
          this.handleBoxClick(box);
        }
      });

      box.on("pointerover", () => {
        if (!this.canChoose) return;

        // stop anything already running
        this.tweens.killTweensOf(box);
        this.tweens.killTweensOf(glow);

        // gentle enlarge
        this.tweens.add({
          targets: box,
          scale: 1.1,
          duration: 200,
          ease: "Quad.easeOut",
        });

        // quick shake
        this.tweens.add({
          targets: box,
          x: originalX + 5, // shift right 5px…
          yoyo: true, // …then back
          repeat: 6, // repeat for a sharper shake
          duration: 50, // very fast
          ease: "Sine.easeInOut",
          onComplete: () => {
            // ensure angle is zero if you also shake/rotate
            box.angle = 0;
          },
        });

        // pulse tween on glow
        this.tweens.add({
          targets: glow,
          alpha: { from: 0.3, to: 0.8 },
          ease: "Sine.easeInOut",
          duration: 800,
          yoyo: true,
          repeat: -1,
        });
      });

      box.on("pointerout", () => {
        if (!this.canChoose) return;

        // kill all
        this.tweens.killTweensOf(box);
        this.tweens.killTweensOf(glow);

        // restore everything nicely
        this.tweens.add({
          targets: box,
          scale: 1,
          x: originalX,
          y: originalY,
          angle: 0,
          duration: 200,
          ease: "Quad.easeOut",
        });

        this.tweens.add({
          targets: glow,
          alpha: 0,
          scale: 1,
          duration: 200,
          ease: "Quad.easeOut",
        });
      });
    });
  }

  private async handleBoxClick(chosenBox: Phaser.GameObjects.Sprite) {
    this.canChoose = false; // Prevent further clicks

    const chosenBoxIndex = chosenBox.getData("index") as number;

    // Animate the chosen box
    let bounceTween = this.tweens.add({
      targets: chosenBox,
      y: "-=50",
      duration: 250,
      ease: "Sine.easeOut",
      yoyo: true,
      repeat: -1, // Infinite repeat
    });
    try {
      // Call the server-side API
      const response = await fetch("/api/games/treasure-box", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chosenBoxIndex }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.error;
        throw Error(errorMessage);
      }
      const { playerPrizeString, allPrizesString } = await response.json();

      bounceTween.on("yoyo", () => {
        bounceTween.stop();
      });
      this.revealPrizes(chosenBoxIndex, playerPrizeString, allPrizesString);
    } catch (error: any) {
      this.tweens.add({ targets: chosenBox, scale: 1, duration: 200 });
      this.statusText.setText(error);
      this.canChoose = true; // Re-enable choice on error
    }
  }

  private revealPrizes(
    chosenIndex: number,
    playerPrizeString: string,
    allPrizesString: string[]
  ) {
    this.boxes.forEach((box, index) => {
      // Reveal animation for all boxes
      this.tweens.add({
        targets: box,
        scaleX: 0,
        duration: 300,
        ease: "Power2",
        onComplete: () => {
          // ### box itself
          box.setTexture("box_open");
          this.tweens.add({
            targets: box,
            scaleX: 1,
            duration: 300,
            ease: "Power2",
          });
        },
      });

      if (index === chosenIndex) {
        // Special particle effect for the chosen box
        const particles = this.add.particles(box.x, box.y, "particle", {
          speed: { min: 200, max: 400 }, // shoot out 2–4× faster
          angle: { min: 0, max: 360 }, // full 360° spread
          scale: { start: 0.5, end: 0 },
          blendMode: "ADD",
          lifespan: 1000, // live a bit longer to travel farther
          quantity: 0,
        });
        particles.explode(30);

        // prize text for chosen box
        const graphics = this.add.graphics();

        // Define text content and style
        const textString = allPrizesString[index];
        const textStyle = {
          fontSize: "24px",
          color: "#000000",
          fontStyle: "bold",
          padding: { x: 10, y: 6 },
        };
        const textObj = this.add
          .text(
            box.x,
            box.y + box.displayHeight / 2 + 30,
            textString,
            textStyle
          )
          .setOrigin(0.5, 0);
        const bounds = textObj.getBounds();

        // Draw a rounded rectangle background with glow effect
        graphics.fillStyle(0xffff00, 1); // Black fill
        graphics.lineStyle(4, 0x000000, 1); // Yellow border
        graphics.strokeRoundedRect(
          bounds.x - 10,
          bounds.y - 6,
          bounds.width + 20,
          bounds.height + 12,
          12
        );
        graphics.fillRoundedRect(
          bounds.x - 10,
          bounds.y - 6,
          bounds.width + 20,
          bounds.height + 12,
          12
        );
      } else {
        //  ### prize text box
        const graphics = this.add.graphics();

        // Define text content and style
        const textString = allPrizesString[index];
        const textStyle = {
          fontSize: "24px",
          color: "#ffff00",
          fontStyle: "bold",
          padding: { x: 10, y: 6 },
        };
        const textObj = this.add
          .text(
            box.x,
            box.y + box.displayHeight / 2 + 30,
            textString,
            textStyle
          )
          .setOrigin(0.5, 0);
        const bounds = textObj.getBounds();

        // Draw a rounded rectangle background with glow effect
        graphics.fillStyle(0x000000, 1); // Black fill
        graphics.lineStyle(3, 0xffff00, 1); // Yellow border
        graphics.strokeRoundedRect(
          bounds.x - 10,
          bounds.y - 6,
          bounds.width + 20,
          bounds.height + 12,
          12
        );
        graphics.fillRoundedRect(
          bounds.x - 10,
          bounds.y - 6,
          bounds.width + 20,
          bounds.height + 12,
          12
        );
      }
    });

    this.statusText.setText("You won " + playerPrizeString + " !");

    //Notify the React component that the game is over
    this.time.delayedCall(1500, () => {
      const onGameOver = this.registry.get("onGameOver");
      if (onGameOver) {
        onGameOver(playerPrizeString);
      }
    });
  }

  update() {
    // each frame, move it to the pointer’s position
    const p = this.input.activePointer;
    this.keyCursor.setPosition(p.x, p.y);
  }
}
