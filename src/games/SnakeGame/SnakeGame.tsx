import React, { useState, useEffect, useRef, useContext } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import { ScoreContext } from "../../context/ScoreContext";
import { soundManager } from "../../utils/sound";
import "./SnakeGame.css";

const GRID_SIZE = 20; // 20x20 grid
const CELL_SIZE = 20; // 20px per cell -> 400x400 canvas

interface SpeedConfig {
  name: string;
  interval: number;
}

const SPEED_CONFIG: Record<string, SpeedConfig> = {
  slow: { name: "Slow", interval: 140 },
  medium: { name: "Medium", interval: 100 },
  fast: { name: "Fast", interval: 60 }
};

interface Position {
  x: number;
  y: number;
}

interface Food extends Position {
  isBonus: boolean;
}

const SnakeGame: React.FC = () => {
  const { stats, recordResult } = useContext(ScoreContext);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [speed, setSpeed] = useState<string>("medium");
  
  const [snake, setSnake] = useState<Position[]>([
    { x: 10, y: 10 },
    { x: 10, y: 11 },
    { x: 10, y: 12 }
  ]);
  const [dir, setDir] = useState<"UP" | "DOWN" | "LEFT" | "RIGHT">("UP");
  const [food, setFood] = useState<Food>({ x: 5, y: 5, isBonus: false });
  
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(stats.snake?.highScore || 0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  const dirRef = useRef(dir);
  dirRef.current = dir;

  // Generate random food coordinate
  const getRandomFood = (currentSnake: Position[]): Food => {
    let newFood: Food;
    while (true) {
      const x = Math.floor(Math.random() * GRID_SIZE);
      const y = Math.floor(Math.random() * GRID_SIZE);
      const onSnake = currentSnake.some((segment) => segment.x === x && segment.y === y);
      if (!onSnake) {
        const isBonus = Math.random() < 0.25; // 25% chance for bonus golden food
        newFood = { x, y, isBonus };
        break;
      }
    }
    return newFood;
  };

  // Start / Reset Game
  const initGame = () => {
    soundManager.playClick();
    const initialSnake = [
      { x: 10, y: 10 },
      { x: 10, y: 11 },
      { x: 10, y: 12 }
    ];
    setSnake(initialSnake);
    setDir("UP");
    setScore(0);
    setFood(getRandomFood(initialSnake));
    setIsGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
  };

  // Keyboard Event Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "KeyW", "KeyA", "KeyS", "KeyD"].includes(e.code)) {
        e.preventDefault();
      }

      if (!hasStarted || isGameOver) return;

      const currentDir = dirRef.current;
      if ((e.code === "ArrowUp" || e.code === "KeyW") && currentDir !== "DOWN") {
        setDir("UP");
      } else if ((e.code === "ArrowDown" || e.code === "KeyS") && currentDir !== "UP") {
        setDir("DOWN");
      } else if ((e.code === "ArrowLeft" || e.code === "KeyA") && currentDir !== "RIGHT") {
        setDir("LEFT");
      } else if ((e.code === "ArrowRight" || e.code === "KeyD") && currentDir !== "LEFT") {
        setDir("RIGHT");
      } else if (e.code === "Space") {
        setIsPaused((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasStarted, isGameOver]);

  // Main Game Loop
  useEffect(() => {
    if (!hasStarted || isPaused || isGameOver) return;

    const gameInterval = setInterval(() => {
      setSnake((prevSnake) => {
        const head = { ...prevSnake[0] };
        const currentDir = dirRef.current;

        if (currentDir === "UP") head.y -= 1;
        if (currentDir === "DOWN") head.y += 1;
        if (currentDir === "LEFT") head.x -= 1;
        if (currentDir === "RIGHT") head.x += 1;

        // Wall collision check
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          handleGameOver();
          return prevSnake;
        }

        // Self collision check
        if (prevSnake.some((seg) => seg.x === head.x && seg.y === head.y)) {
          handleGameOver();
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Check food collision
        if (head.x === food.x && head.y === food.y) {
          soundManager.playEat();
          const pts = food.isBonus ? 30 : 10;
          const newScore = score + pts;
          setScore(newScore);

          if (newScore > highScore) {
            setHighScore(newScore);
          }

          setFood(getRandomFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail segment
        }

        return newSnake;
      });
    }, SPEED_CONFIG[speed].interval);

    return () => clearInterval(gameInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasStarted, isPaused, isGameOver, food, speed, score, highScore]);

  const handleGameOver = () => {
    setIsGameOver(true);
    recordResult("snake", "win", { score });
  };

  // Canvas Render Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear grid background
    ctx.fillStyle = "#0d1121";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw subtle grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(canvas.width, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw Food
    if (food) {
      ctx.save();
      ctx.shadowBlur = 15;
      ctx.shadowColor = food.isBonus ? "#ffb700" : "#ff007f";
      ctx.fillStyle = food.isBonus ? "#ffb700" : "#ff007f";
      ctx.beginPath();
      const centerX = food.x * CELL_SIZE + CELL_SIZE / 2;
      const centerY = food.y * CELL_SIZE + CELL_SIZE / 2;
      ctx.arc(centerX, centerY, CELL_SIZE / 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw Snake
    snake.forEach((seg, index) => {
      ctx.save();
      if (index === 0) {
        // Head
        ctx.fillStyle = "#00f2fe";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#00f2fe";
      } else {
        // Body gradient
        ctx.fillStyle = "#7f00ff";
        ctx.shadowBlur = 4;
        ctx.shadowColor = "#7f00ff";
      }

      ctx.beginPath();
      if (typeof (ctx as any).roundRect === "function") {
        (ctx as any).roundRect(
          seg.x * CELL_SIZE + 1,
          seg.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2,
          index === 0 ? 6 : 4
        );
      } else {
        ctx.rect(
          seg.x * CELL_SIZE + 1,
          seg.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2
        );
      }
      ctx.fill();
      ctx.restore();
    });
  }, [snake, food]);

  const handleVirtualDir = (newDir: "UP" | "DOWN" | "LEFT" | "RIGHT") => {
    if (!hasStarted || isGameOver) return;
    const currentDir = dirRef.current;
    if (newDir === "UP" && currentDir !== "DOWN") setDir("UP");
    if (newDir === "DOWN" && currentDir !== "UP") setDir("DOWN");
    if (newDir === "LEFT" && currentDir !== "RIGHT") setDir("LEFT");
    if (newDir === "RIGHT" && currentDir !== "LEFT") setDir("RIGHT");
  };

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content snake-page">
        <div className="game-header">
          <h1>🐍 Cyberpunk Snake</h1>
          <p>Steer the neon snake, devour glowing food, and dodge the boundaries!</p>
        </div>

        {/* Speed Controls */}
        <div className="snake-controls glass-panel">
          <div className="control-group">
            <label>Speed Level:</label>
            {Object.keys(SPEED_CONFIG).map((key) => (
              <button
                key={key}
                className={`control-btn ${speed === key ? "active" : ""}`}
                onClick={() => setSpeed(key)}
              >
                {SPEED_CONFIG[key].name}
              </button>
            ))}
          </div>
        </div>

        {/* Score Header */}
        <div className="snake-score-bar glass-panel">
          <div className="score-box">
            <span className="score-label">SCORE</span>
            <span className="score-val">{score}</span>
          </div>

          <div className="score-box">
            <span className="score-label">HIGH SCORE</span>
            <span className="score-val gold-text">{highScore}</span>
          </div>

          {hasStarted && !isGameOver && (
            <button className="btn-secondary pause-btn" onClick={() => setIsPaused(!isPaused)}>
              {isPaused ? "▶️ Resume" : "⏸️ Pause"}
            </button>
          )}
        </div>

        {/* Canvas Arena Container */}
        <div className="canvas-wrapper glass-panel">
          <canvas
            ref={canvasRef}
            width={GRID_SIZE * CELL_SIZE}
            height={GRID_SIZE * CELL_SIZE}
            className="snake-canvas"
          />

          {/* Start Overlay */}
          {!hasStarted && (
            <div className="canvas-overlay">
              <h2>🐍 READY TO PLAY?</h2>
              <p>Use Arrow Keys / WASD or the D-Pad below</p>
              <button className="btn-primary hero-btn" onClick={initGame}>
                START GAME ▶
              </button>
            </div>
          )}

          {/* Game Over Overlay */}
          {isGameOver && (
            <div className="canvas-overlay">
              <h2 className="loss-text">💥 GAME OVER</h2>
              <p>Final Score: <strong>{score}</strong></p>
              <button className="btn-primary hero-btn" onClick={initGame}>
                PLAY AGAIN 🔄
              </button>
            </div>
          )}

          {/* Pause Overlay */}
          {isPaused && !isGameOver && (
            <div className="canvas-overlay">
              <h2>⏸️ GAME PAUSED</h2>
              <button className="btn-primary" onClick={() => setIsPaused(false)}>
                RESUME ▶
              </button>
            </div>
          )}
        </div>

        {/* Virtual D-Pad for Mobile & Mouse Controls */}
        <div className="dpad-container">
          <button className="dpad-btn up" onClick={() => handleVirtualDir("UP")}>⬆️</button>
          <div className="dpad-row">
            <button className="dpad-btn left" onClick={() => handleVirtualDir("LEFT")}>⬅️</button>
            <button className="dpad-btn down" onClick={() => handleVirtualDir("DOWN")}>⬇️</button>
            <button className="dpad-btn right" onClick={() => handleVirtualDir("RIGHT")}>➡️</button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SnakeGame;
