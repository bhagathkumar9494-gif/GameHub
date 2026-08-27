import React, { useState, useEffect, useContext } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import { ScoreContext } from "../../context/ScoreContext";
import { soundManager } from "../../utils/sound";
import "./MemoryGame.css";

interface CardItem {
  id: string;
  symbol: string;
  pairId: number;
}

const THEMES: Record<string, string[]> = {
  emojis: ["🚀", "👾", "🍕", "🎸", "💎", "🔥", "🦄", "⚡", "🔮", "🥑", "🏆", "🎯"],
  gaming: ["🎮", "🕹️", "⚔️", "🛡️", "🏹", "👑", "💣", "🧪", "🔑", "🗝️", "💎", "⭐"],
  space: ["🪐", "🌕", "☄️", "🛸", "🛰️", "🌌", "⭐", "👨‍🚀", " Alien ", "⚡", "☀️", "🌍"]
};

interface DiffConfig {
  name: string;
  pairs: number;
  cols: number;
}

const DIFFICULTY: Record<string, DiffConfig> = {
  easy: { name: "Easy (4x3)", pairs: 6, cols: 4 },
  medium: { name: "Medium (4x4)", pairs: 8, cols: 4 },
  hard: { name: "Hard (6x4)", pairs: 12, cols: 6 }
};

const MemoryGame: React.FC = () => {
  const { recordResult } = useContext(ScoreContext);

  const [difficulty, setDifficulty] = useState<string>("medium");
  const [theme, setTheme] = useState<string>("emojis");
  
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]); // indices of currently flipped cards
  const [matched, setMatched] = useState<number[]>([]); // array of matched pairIds
  const [moves, setMoves] = useState<number>(0);
  const [time, setTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isWon, setIsWon] = useState<boolean>(false);

  // Timer effect
  useEffect(() => {
    let interval: any = null;
    if (isPlaying && !isWon) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isWon]);

  // Start / restart game
  const initGame = (diffKey: string = difficulty, themeKey: string = theme) => {
    soundManager.playClick();
    const config = DIFFICULTY[diffKey];
    const pool = THEMES[themeKey].slice(0, config.pairs);
    
    // Create pair items
    let cardPairs: CardItem[] = [];
    pool.forEach((symbol, index) => {
      cardPairs.push({ id: `${index}-a`, symbol, pairId: index });
      cardPairs.push({ id: `${index}-b`, symbol, pairId: index });
    });

    // Shuffle
    cardPairs.sort(() => Math.random() - 0.5);

    setCards(cardPairs);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setTime(0);
    setIsPlaying(false);
    setIsWon(false);
  };

  useEffect(() => {
    initGame(difficulty, theme);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty, theme]);

  const handleCardClick = (index: number) => {
    if (flipped.length >= 2 || flipped.includes(index) || matched.includes(cards[index].pairId)) {
      return;
    }

    if (!isPlaying) setIsPlaying(true);

    soundManager.playMove();
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((prev) => prev + 1);
      const [firstIdx, secondIdx] = newFlipped;
      if (cards[firstIdx].pairId === cards[secondIdx].pairId) {
        // Match!
        soundManager.playMatch();
        const newMatched = [...matched, cards[firstIdx].pairId];
        setMatched(newMatched);
        setFlipped([]);

        // Check if all matched
        if (newMatched.length === DIFFICULTY[difficulty].pairs) {
          setIsWon(true);
          setIsPlaying(false);
          recordResult("memory", "win", { time: time + 1, moves: moves + 1 });
        }
      } else {
        // No match - flip back after delay
        setTimeout(() => {
          setFlipped([]);
        }, 900);
      }
    }
  };

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content memory-page">
        <div className="game-header">
          <h1>🧠 Memory Match Challenge</h1>
          <p>Flip cards, find matching pairs, and test your speed & recall!</p>
        </div>

        {/* Options & Controls Bar */}
        <div className="memory-controls glass-panel">
          <div className="control-group">
            <label>Difficulty:</label>
            {Object.keys(DIFFICULTY).map((key) => (
              <button
                key={key}
                className={`control-btn ${difficulty === key ? "active" : ""}`}
                onClick={() => setDifficulty(key)}
              >
                {DIFFICULTY[key].name}
              </button>
            ))}
          </div>

          <div className="control-group">
            <label>Theme:</label>
            {Object.keys(THEMES).map((key) => (
              <button
                key={key}
                className={`control-btn ${theme === key ? "active" : ""}`}
                onClick={() => setTheme(key)}
              >
                {key.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Live Scorebar */}
        <div className="memory-stats glass-panel">
          <div className="stat-item">
            <span className="stat-label">⏱️ TIME</span>
            <span className="stat-value">{time}s</span>
          </div>

          <div className="stat-item">
            <span className="stat-label">🎯 MOVES</span>
            <span className="stat-value">{moves}</span>
          </div>

          <div className="stat-item">
            <span className="stat-label">🧩 MATCHED</span>
            <span className="stat-value">{matched.length} / {DIFFICULTY[difficulty].pairs}</span>
          </div>

          <button className="btn-secondary restart-btn" onClick={() => initGame()}>
            🔄 Restart
          </button>
        </div>

        {/* Victory Screen Banner */}
        {isWon && (
          <div className="victory-banner glass-panel">
            <h2>🎉 CONGRATULATIONS!</h2>
            <p>You matched all pairs in <strong>{time} seconds</strong> with <strong>{moves} moves</strong>!</p>
            <button className="btn-primary hero-btn" onClick={() => initGame()}>
              Play Again 🔄
            </button>
          </div>
        )}

        {/* Card Grid */}
        <div className={`cards-grid cols-${DIFFICULTY[difficulty].cols}`}>
          {cards.map((card, index) => {
            const isFlipped = flipped.includes(index) || matched.includes(card.pairId);
            const isMatched = matched.includes(card.pairId);

            return (
              <div
                key={card.id}
                className={`memory-card ${isFlipped ? "flipped" : ""} ${isMatched ? "matched" : ""}`}
                onClick={() => handleCardClick(index)}
              >
                <div className="card-inner">
                  <div className="card-front">
                    <span className="card-icon">❓</span>
                  </div>
                  <div className="card-back">
                    <span className="card-symbol">{card.symbol}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MemoryGame;
