export const EVOLUTION_STAGES = [
  {
    level: 1,
    name: "Guppy",
    threshold: 0,
    color: "#fbbf24", // Yellow
    bodyStyle: "bubbles",
  },
  {
    level: 2,
    name: "Dolphin",
    threshold: 5,
    color: "#94a3b8", // Sleek Gray
    bodyStyle: "waves",
  },
  {
    level: 3,
    name: "Great White",
    threshold: 15,
    color: "#47694c", // Dark Slate
    bodyStyle: "fins",
  },
  {
    level: 4,
    name: "Docker Whale",
    threshold: 30,
    color: "#0ea5e9", // Docker Blue
    bodyStyle: "containers",
  },
];
export class WhaleGame {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.cellSize = 20;
    this.reset();
  }

  reset() {
    this.whale = {
      body: [{ x: 10, y: 10 }],
      direction: { x: 1, y: 0 },
    };
    this.container = this.generateContainer();
    this.score = 0;
    this.speed = 150; // milliseconds between moves
    this.gameOver = false;
  }

  generateContainer() {
    return {
      x: Math.floor(Math.random() * (this.canvasWidth / this.cellSize)),
      y: Math.floor(Math.random() * (this.canvasHeight / this.cellSize)),
    };
  }

  changeDirection(newDirection) {
    // Prevent 180-degree turns
    if (
      newDirection.x === -this.whale.direction.x ||
      newDirection.y === -this.whale.direction.y
    ) {
      return;
    }
    this.whale.direction = newDirection;
  }

  update() {
    if (this.gameOver) return;

    const head = this.whale.body[0];
    const newHead = {
      x: head.x + this.whale.direction.x,
      y: head.y + this.whale.direction.y,
    };

    // Check wall collision
    if (
      newHead.x < 0 ||
      newHead.x >= this.canvasWidth / this.cellSize ||
      newHead.y < 0 ||
      newHead.y >= this.canvasHeight / this.cellSize
    ) {
      this.gameOver = true;
      return;
    }

    // Check self collision
    if (
      this.whale.body.some(
        (segment) => segment.x === newHead.x && segment.y === newHead.y,
      )
    ) {
      this.gameOver = true;
      return;
    }

    this.whale.body.unshift(newHead);

    // Check container collision
    if (newHead.x === this.container.x && newHead.y === this.container.y) {
      this.score++;
      this.container = this.generateContainer();
      // Increase speed every 5 containers
      if (this.score % 5 === 0) {
        this.speed = Math.max(50, this.speed - 10);
      }
    } else {
      this.whale.body.pop();
    }
  }

  // Inside WhaleGame class...

  getCurrentStage() {
    // Traverse backwards to find the highest threshold we've passed
    for (let i = EVOLUTION_STAGES.length - 1; i >= 0; i--) {
      if (this.score >= EVOLUTION_STAGES[i].threshold) {
        return EVOLUTION_STAGES[i];
      }
    }
    return EVOLUTION_STAGES[0];
  }
}
