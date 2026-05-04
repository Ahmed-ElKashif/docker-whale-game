import { useEffect, useRef, useState } from "react";
import { WhaleGame } from "../utils/gameEngine";

export default function Game({ onGameOver }) {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const intervalRef = useRef(null);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Add these two lines:
  const [evolutionText, setEvolutionText] = useState("");
  const currentStageRef = useRef("Guppy");

  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 400;
  const CELL_SIZE = 20;

  useEffect(() => {
    gameRef.current = new WhaleGame(CANVAS_WIDTH, CANVAS_HEIGHT);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const handleKeyPress = (e) => {
      const directions = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },
      };

      if (directions[e.key]) {
        e.preventDefault();
        gameRef.current.changeDirection(directions[e.key]);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isPlaying]);

  const draw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const game = gameRef.current;

    // 1. Clear canvas with a Deep Ocean Blue
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 2. Draw a subtle, darker grid
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let i = 0; i <= CANVAS_WIDTH; i += CELL_SIZE) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let i = 0; i <= CANVAS_HEIGHT; i += CELL_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_WIDTH, i);
      ctx.stroke();
    }

    // 3. Draw the Food as a Corrugated Shipping Container
    const cx = game.container.x * CELL_SIZE;
    const cy = game.container.y * CELL_SIZE;

    // Base Docker Blue color
    ctx.fillStyle = "#0ea5e9";
    ctx.fillRect(cx + 2, cy + 2, CELL_SIZE - 4, CELL_SIZE - 4);

    // Corrugated metal details (vertical lines) - Slightly darker blue
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 4; i < CELL_SIZE - 3; i += 4) {
      ctx.moveTo(cx + i, cy + 2);
      ctx.lineTo(cx + i, cy + CELL_SIZE - 2);
    }
    ctx.stroke();

    // Corner castings - Deep navy blue
    ctx.fillStyle = "#0c4a6e";
    ctx.fillRect(cx + 2, cy + 2, 3, 3);
    ctx.fillRect(cx + CELL_SIZE - 5, cy + 2, 3, 3);
    ctx.fillRect(cx + 2, cy + CELL_SIZE - 5, 3, 3);
    ctx.fillRect(cx + CELL_SIZE - 5, cy + CELL_SIZE - 5, 3, 3);

    // 4. Draw the Docker Whale
    const currentStage = game.getCurrentStage();

    game.whale.body.forEach((segment, index) => {
      const x = segment.x * CELL_SIZE;
      const y = segment.y * CELL_SIZE;
      const dirX = game.whale.direction.x;
      const dirY = game.whale.direction.y;

      ctx.fillStyle = currentStage.color;

      if (index === 0) {
        // --- DRAW THE HEAD BASED ON EVOLUTION ---
        ctx.save();
        // Translate to center of cell to handle rotations easily
        ctx.translate(x + CELL_SIZE / 2, y + CELL_SIZE / 2);

        // Rotate canvas based on direction for proper facing
        let angle = 0;
        if (dirX === 1)
          angle = 0; // Right
        else if (dirX === -1)
          angle = Math.PI; // Left
        else if (dirY === 1)
          angle = Math.PI / 2; // Down
        else if (dirY === -1) angle = -Math.PI / 2; // Up
        ctx.rotate(angle);

        ctx.beginPath();
        switch (currentStage.name) {
          case "Guppy":
            // Small oval with a little tail sticking out
            ctx.ellipse(0, 0, 8, 6, 0, 0, Math.PI * 2);
            ctx.moveTo(-8, 0);
            ctx.lineTo(-14, -5);
            ctx.lineTo(-14, 5);
            break;

          case "Dolphin":
            // Sleeker, elongated body with a curved snout
            ctx.ellipse(2, 0, 10, 6, 0, 0, Math.PI * 2);
            ctx.ellipse(10, 0, 4, 3, 0, 0, Math.PI * 2); // Snout
            // Dorsal fin
            ctx.moveTo(-2, -6);
            ctx.quadraticCurveTo(0, -12, -6, -10);
            break;

          case "Shark":
            // Aggressive triangular snout, sharp fins
            ctx.moveTo(-10, -6);
            ctx.lineTo(12, 0); // Pointy nose
            ctx.lineTo(-10, 6);
            // Sharp dorsal fin
            ctx.moveTo(-4, -4);
            ctx.lineTo(-2, -14);
            ctx.lineTo(-8, -4);
            break;

          case "Docker Whale":
            // The classic blocky whale
            ctx.roundRect(-10, -10, 20, 20, [4, 8, 4, 4]);
            break;
        }
        ctx.fill();

        // Draw Eyes (standardized for all)
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(4, -3, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(4.5, -3, 1, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      } else {
        // --- DRAW THE BODY (The Tail/Cargo) ---
        ctx.fillStyle = currentStage.color;

        if (currentStage.name === "Docker Whale") {
          // Draw detailed Docker Containers stacked on the back
          ctx.fillStyle = "#0ea5e9"; // Base Blue
          ctx.fillRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);

          // Corrugated lines for the cargo
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let i = 4; i < CELL_SIZE - 3; i += 4) {
            ctx.moveTo(x + i, y + 2);
            ctx.lineTo(x + i, y + CELL_SIZE - 2);
          }
          ctx.stroke();

          // Small corner castings for the cargo
          ctx.fillStyle = "#0c4a6e";
          ctx.fillRect(x + 2, y + 2, 2, 2);
          ctx.fillRect(x + CELL_SIZE - 4, y + 2, 2, 2);
          ctx.fillRect(x + 2, y + CELL_SIZE - 4, 2, 2);
          ctx.fillRect(x + CELL_SIZE - 4, y + CELL_SIZE - 4, 2, 2);
        } else {
          // Draw standard trailing segments, getting slightly smaller towards the end
          const sizeOffset = Math.min(index, 6); // Cap the shrinking
          ctx.beginPath();
          ctx.arc(
            x + CELL_SIZE / 2,
            y + CELL_SIZE / 2,
            CELL_SIZE / 2 - 2 - sizeOffset * 0.5,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    });
  };

  useEffect(() => {
    if (!isPlaying) return;

    const gameLoop = () => {
      const game = gameRef.current;
      game.update();

      if (game.gameOver) {
        setIsPlaying(false);
        clearInterval(intervalRef.current);
        onGameOver(game.score);
        return;
      }

      // --- EVOLUTION DETECTION LOGIC ---
      const currentStage = game.getCurrentStage();
      if (currentStageRef.current !== currentStage.name && game.score > 0) {
        currentStageRef.current = currentStage.name;
        setEvolutionText(`EVOLVED TO ${currentStage.name.toUpperCase()}!`);

        // Hide the text after 2 seconds
        setTimeout(() => {
          setEvolutionText("");
        }, 2000);
      }

      setScore(game.score);
      draw();
    };

    intervalRef.current = setInterval(gameLoop, gameRef.current.speed);

    return () => clearInterval(intervalRef.current);
  }, [isPlaying, onGameOver]);

  const startGame = () => {
    gameRef.current.reset();
    setScore(0);
    setIsPlaying(true);
    draw();
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h1 style={{ color: "#2563eb", marginBottom: "20px" }}>
        🐋 Docker Whale Game
      </h1>
      <div
        style={{ marginBottom: "10px", fontSize: "24px", fontWeight: "bold" }}
      >
        Score: {score}
      </div>
      {/* Wrapper div for relative positioning */}
      <div style={{ position: "relative", display: "inline-block" }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          style={{
            border: "3px solid #2563eb",
            borderRadius: "8px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          }}
        />

        {/* The Evolution Overlay Text */}
        {evolutionText && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              color: "#fbbf24", // Vibrant Guppy Yellow
              fontSize: "42px",
              fontWeight: "900",
              textShadow: "4px 4px 0px #0f172a", // Deep shadow to pop off the canvas
              pointerEvents: "none", // Ensures mouse clicks pass through to the canvas
              zIndex: 10,
              fontStyle: "italic",
              letterSpacing: "2px",
            }}
          >
            {evolutionText}
          </div>
        )}
      </div>
      <div style={{ marginTop: "20px" }}>
        {!isPlaying && (
          <button
            onClick={startGame}
            style={{
              padding: "12px 24px",
              fontSize: "18px",
              backgroundColor: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            {score > 0 ? "Play Again" : "Start Game"}
          </button>
        )}
      </div>
      <div style={{ marginTop: "15px", color: "#64748b" }}>
        Use arrow keys to control the whale
      </div>
    </div>
  );
}
