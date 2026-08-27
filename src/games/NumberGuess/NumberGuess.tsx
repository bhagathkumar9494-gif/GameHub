import React, { useState, useEffect, useContext, FormEvent } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import { ScoreContext } from "../../context/ScoreContext";
import { soundManager } from "../../utils/sound";
import "./NumberGuess.css";

interface DiffConfig {
  name: string;
  maxRange: number;
  maxAttempts: number;
}

const DIFFICULTY_CONFIG: Record<string, DiffConfig> = {
  easy: { name: "Easy", maxRange: 50, maxAttempts: 10 },
  medium: { name: "Medium", maxRange: 100, maxAttempts: 7 },
  hard: { name: "Hard", maxRange: 500, maxAttempts: 5 }
};

interface Attempt {
  number: number;
  direction: "higher" | "lower" | "correct";
  closeness: string;
  diff: number;
}

interface Feedback {
  message: string;
  type: "info" | "warning" | "success" | "error";
}

const NumberGuess: React.FC = () => {
  const { recordResult } = useContext(ScoreContext);

  const [difficulty, setDifficulty] = useState<string>("medium");
  const config = DIFFICULTY_CONFIG[difficulty];

  const [targetNumber, setTargetNumber] = useState<number>(1);
  const [guessInput, setGuessInput] = useState<string>("");
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [gameState, setGameState] = useState<"playing" | "won" | "lost">("playing");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hint, setHint] = useState<string>("");
  const [showHint, setShowHint] = useState<boolean>(false);

  // Initialize new game
  const initGame = (diff = difficulty) => {
    soundManager.playClick();
    const cfg = DIFFICULTY_CONFIG[diff];
    const secret = Math.floor(Math.random() * cfg.maxRange) + 1;
    setTargetNumber(secret);
    setAttempts([]);
    setGuessInput("");
    setGameState("playing");
    setFeedback({ message: `Guess a number between 1 and ${cfg.maxRange}!`, type: "info" });
    setHint("");
    setShowHint(false);
  };

  useEffect(() => {
    initGame(difficulty);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  const handleGuessSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (gameState !== "playing") return;

    const num = parseInt(guessInput, 10);
    if (isNaN(num) || num < 1 || num > config.maxRange) {
      setFeedback({ message: `Please enter a valid number between 1 and ${config.maxRange}`, type: "warning" });
      return;
    }

    if (attempts.some((a) => a.number === num)) {
      setFeedback({ message: `You already tried ${num}! Try a different number.`, type: "warning" });
      return;
    }

    soundManager.playMove();
    const diff = Math.abs(num - targetNumber);
    let hintDir = num < targetNumber ? "HIGHER ⬆️" : "LOWER ⬇️";
    let closenessText = "";

    if (diff === 0) {
      closenessText = "🎉 EXACT MATCH!";
    } else if (diff <= 5) {
      closenessText = "🔥 BOILING HOT! Go " + hintDir;
    } else if (diff <= 15) {
      closenessText = "♨️ WARM! Go " + hintDir;
    } else if (diff <= 30) {
      closenessText = "🌤️ COOL! Go " + hintDir;
    } else {
      closenessText = "❄️ ICE COLD! Go " + hintDir;
    }

    const newAttempt: Attempt = {
      number: num,
      direction: num < targetNumber ? "higher" : num > targetNumber ? "lower" : "correct",
      closeness: closenessText,
      diff
    };

    const newAttempts = [newAttempt, ...attempts];
    setAttempts(newAttempts);
    setGuessInput("");

    if (num === targetNumber) {
      setGameState("won");
      setFeedback({ message: `🎉 BINGO! ${num} is correct! You solved it in ${newAttempts.length} attempts!`, type: "success" });
      recordResult("numberguess", "win", { guesses: newAttempts.length });
    } else if (newAttempts.length >= config.maxAttempts) {
      setGameState("lost");
      setFeedback({ message: `💥 Game Over! Out of attempts. The secret number was ${targetNumber}.`, type: "error" });
      recordResult("numberguess", "loss");
    } else {
      setFeedback({ message: closenessText, type: "info" });
    }
  };

  const generateHint = () => {
    soundManager.playClick();
    setShowHint(true);
    const isEven = targetNumber % 2 === 0;
    const isDiv5 = targetNumber % 5 === 0;
    if (isDiv5) {
      setHint(`💡 Hint: The secret number is divisible by 5 and is ${isEven ? "Even" : "Odd"}.`);
    } else {
      setHint(`💡 Hint: The secret number is ${isEven ? "Even" : "Odd"} and between ${Math.max(1, targetNumber - 15)} and ${Math.min(config.maxRange, targetNumber + 15)}.`);
    }
  };

  const remainingAttempts = config.maxAttempts - attempts.length;

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content numberguess-page">
        <div className="game-header">
          <h1>🔢 Number Guessing Challenge</h1>
          <p>Crack the secret code with proximity clues and smart guessing!</p>
        </div>

        {/* Difficulty Selector */}
        <div className="difficulty-tabs glass-panel">
          {Object.keys(DIFFICULTY_CONFIG).map((key) => (
            <button
              key={key}
              className={`diff-btn ${difficulty === key ? "active" : ""}`}
              onClick={() => setDifficulty(key)}
            >
              {DIFFICULTY_CONFIG[key].name} (1 - {DIFFICULTY_CONFIG[key].maxRange})
            </button>
          ))}
        </div>

        {/* Status Card */}
        <div className="game-status-card glass-panel">
          <div className="attempts-header">
            <span>Attempts Left: <strong className={remainingAttempts <= 2 ? "warning-text" : ""}>{remainingAttempts} / {config.maxAttempts}</strong></span>
            <span>Range: <strong>1 - {config.maxRange}</strong></span>
          </div>

          <div className="attempts-bar-container">
            <div 
              className="attempts-bar-fill" 
              style={{ width: `${(remainingAttempts / config.maxAttempts) * 100}%` }}
            ></div>
          </div>

          {/* Feedback Message */}
          {feedback && (
            <div className={`feedback-banner ${feedback.type}`}>
              {feedback.message}
            </div>
          )}

          {/* Input Form */}
          {gameState === "playing" ? (
            <form onSubmit={handleGuessSubmit} className="guess-form">
              <input
                type="number"
                min="1"
                max={config.maxRange}
                placeholder={`Enter guess (1-${config.maxRange})`}
                value={guessInput}
                onChange={(e) => setGuessInput(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn-primary">
                GUESS
              </button>
            </form>
          ) : (
            <div className="play-again-box">
              <button className="btn-primary hero-btn" onClick={() => initGame()}>
                🔄 Play Again
              </button>
            </div>
          )}

          {/* Hint button */}
          {gameState === "playing" && !showHint && (
            <button className="btn-secondary hint-btn" onClick={generateHint}>
              💡 Need a Hint?
            </button>
          )}

          {showHint && <div className="hint-banner">{hint}</div>}
        </div>

        {/* Guess History */}
        {attempts.length > 0 && (
          <div className="history-section glass-panel">
            <h3>📜 Guess History</h3>
            <div className="history-list">
              {attempts.map((att, index) => (
                <div key={index} className="history-item">
                  <span className="guess-num">#{attempts.length - index}: <strong>{att.number}</strong></span>
                  <span className="guess-closeness">{att.closeness}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default NumberGuess;
