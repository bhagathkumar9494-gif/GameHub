import React, { useState, useContext } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import { ScoreContext } from "../../context/ScoreContext";
import { soundManager } from "../../utils/sound";
import "./RockPaperScissors.css";

interface Choice {
  id: string;
  name: string;
  icon: string;
  beats: string[];
}

const CHOICES_CLASSIC: Choice[] = [
  { id: "rock", name: "Rock", icon: "🪨", beats: ["scissors"] },
  { id: "paper", name: "Paper", icon: "📄", beats: ["rock"] },
  { id: "scissors", name: "Scissors", icon: "✂️", beats: ["paper"] }
];

const CHOICES_EXPANDED: Choice[] = [
  { id: "rock", name: "Rock", icon: "🪨", beats: ["scissors", "lizard"] },
  { id: "paper", name: "Paper", icon: "📄", beats: ["rock", "spock"] },
  { id: "scissors", name: "Scissors", icon: "✂️", beats: ["paper", "lizard"] },
  { id: "lizard", name: "Lizard", icon: "🦎", beats: ["spock", "paper"] },
  { id: "spock", name: "Spock", icon: "🖖", beats: ["scissors", "rock"] }
];

const RockPaperScissors: React.FC = () => {
  const { recordResult } = useContext(ScoreContext);

  const [mode, setMode] = useState<"classic" | "bonus">("classic"); // "classic" (3) or "bonus" (5)
  const choices = mode === "classic" ? CHOICES_CLASSIC : CHOICES_EXPANDED;

  const [playerChoice, setPlayerChoice] = useState<Choice | null>(null);
  const [computerChoice, setComputerChoice] = useState<Choice | null>(null);
  const [isRevealing, setIsRevealing] = useState<boolean>(false);
  const [result, setResult] = useState<"win" | "loss" | "draw" | null>(null);
  const [streak, setStreak] = useState<number>(0);
  const [showRules, setShowRules] = useState<boolean>(false);

  const handleSelectChoice = (choice: Choice) => {
    if (isRevealing) return;

    soundManager.playClick();
    setPlayerChoice(choice);
    setIsRevealing(true);
    setResult(null);
    setComputerChoice(null);

    // Reveal animation delay
    setTimeout(() => {
      soundManager.playMove();
      const comp = choices[Math.floor(Math.random() * choices.length)];
      setComputerChoice(comp);
      setIsRevealing(false);

      if (choice.id === comp.id) {
        setResult("draw");
        recordResult("rps", "tie");
      } else if (choice.beats.includes(comp.id)) {
        setResult("win");
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        recordResult("rps", "win", { streak: nextStreak });
      } else {
        setResult("loss");
        setStreak(0);
        recordResult("rps", "loss");
      }
    }, 700);
  };

  const resetMatch = () => {
    setPlayerChoice(null);
    setComputerChoice(null);
    setResult(null);
  };

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content rps-page">
        <div className="game-header">
          <h1>✊📄✂️ Rock Paper Scissors</h1>
          <p>Test your luck & strategy against the computer!</p>
        </div>

        {/* Mode & Streak Controls */}
        <div className="rps-controls glass-panel">
          <div className="mode-toggle">
            <button
              className={`mode-btn ${mode === "classic" ? "active" : ""}`}
              onClick={() => { setMode("classic"); resetMatch(); }}
            >
              Classic (3-Way)
            </button>
            <button
              className={`mode-btn ${mode === "bonus" ? "active" : ""}`}
              onClick={() => { setMode("bonus"); resetMatch(); }}
            >
              Bonus (RPS-Lizard-Spock)
            </button>
          </div>

          <div className="streak-badge">
            🔥 Current Streak: <strong>{streak}</strong>
          </div>

          <button className="btn-secondary rules-btn" onClick={() => setShowRules(!showRules)}>
            📜 {showRules ? "Hide Rules" : "View Rules"}
          </button>
        </div>

        {/* Expanded Rules Modal / Panel */}
        {showRules && (
          <div className="rules-panel glass-panel">
            <h3>📜 Game Rules</h3>
            {mode === "classic" ? (
              <ul>
                <li>🪨 Rock crushes ✂️ Scissors</li>
                <li>📄 Paper covers 🪨 Rock</li>
                <li>✂️ Scissors cuts 📄 Paper</li>
              </ul>
            ) : (
              <ul>
                <li>✂️ Scissors cuts 📄 Paper & decapitates 🦎 Lizard</li>
                <li>📄 Paper covers 🪨 Rock & disproves 🖖 Spock</li>
                <li>🪨 Rock crushes 🦎 Lizard & crushes ✂️ Scissors</li>
                <li>🦎 Lizard poisons 🖖 Spock & eats 📄 Paper</li>
                <li>🖖 Spock smashes ✂️ Scissors & vaporizes 🪨 Rock</li>
              </ul>
            )}
          </div>
        )}

        {/* Showdown Arena */}
        <div className="arena-card glass-panel">
          <div className="fighter-side">
            <span className="fighter-label">YOU</span>
            <div className={`fighter-box ${playerChoice ? "selected" : ""}`}>
              <span className="fighter-icon">{playerChoice ? playerChoice.icon : "❓"}</span>
              <span className="fighter-name">{playerChoice ? playerChoice.name : "Choose below"}</span>
            </div>
          </div>

          <div className="vs-badge">
            {isRevealing ? <span className="spinner">⚡</span> : "VS"}
          </div>

          <div className="fighter-side">
            <span className="fighter-label">COMPUTER</span>
            <div className={`fighter-box ${computerChoice ? "selected" : ""}`}>
              <span className="fighter-icon">{computerChoice ? computerChoice.icon : "🤖"}</span>
              <span className="fighter-name">{computerChoice ? computerChoice.name : "Waiting..."}</span>
            </div>
          </div>
        </div>

        {/* Outcome Banner */}
        {result && (
          <div className={`result-banner ${result}`}>
            {result === "win" && "🎉 YOU WIN THIS ROUND!"}
            {result === "loss" && "💥 COMPUTER WINS!"}
            {result === "draw" && "🤝 IT'S A DRAW!"}
          </div>
        )}

        {/* Choice Selection Grid */}
        <div className="choices-section">
          <h3>Make Your Move:</h3>
          <div className={`choices-grid ${mode}`}>
            {choices.map((c) => (
              <button
                key={c.id}
                className="choice-card"
                onClick={() => handleSelectChoice(c)}
                disabled={isRevealing}
              >
                <span className="choice-icon">{c.icon}</span>
                <span className="choice-name">{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default RockPaperScissors;
