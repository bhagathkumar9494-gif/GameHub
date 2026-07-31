import { createContext, useState, useEffect } from "react";
import { soundManager } from "../utils/sound";

export const ScoreContext = createContext();

const STORAGE_KEY = "gameverse_stats_v2";

const initialStats = {
  wins: 0,
  losses: 0,
  ties: 0,
  totalPlayed: 0,
  tictactoe: { wins: 0, losses: 0, ties: 0, played: 0 },
  numberguess: { wins: 0, losses: 0, bestGuesses: null, played: 0 },
  rps: { wins: 0, losses: 0, ties: 0, maxStreak: 0, played: 0 },
  memory: { wins: 0, losses: 0, bestTime: null, played: 0 },
  snake: { highScore: 0, played: 0 }
};

export const ScoreProvider = ({ children }) => {
  const [stats, setStats] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...initialStats, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn("Failed to load stats from localStorage", e);
    }
    return initialStats;
  });

  const [soundMuted, setSoundMuted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {
      console.warn("Failed to save stats to localStorage", e);
    }
  }, [stats]);

  const toggleSound = () => {
    setSoundMuted((prev) => {
      const next = !prev;
      soundManager.setMuted(next);
      return next;
    });
  };

  const recordResult = (gameId, result, extraData = {}) => {
    setStats((prev) => {
      const newStats = { ...prev };
      newStats.totalPlayed += 1;

      if (result === "win") {
        newStats.wins += 1;
        soundManager.playWin();
      } else if (result === "loss") {
        newStats.losses += 1;
        soundManager.playLoss();
      } else if (result === "tie") {
        newStats.ties += 1;
      }

      if (gameId && newStats[gameId]) {
        const gameObj = { ...newStats[gameId] };
        gameObj.played += 1;

        if (result === "win") gameObj.wins = (gameObj.wins || 0) + 1;
        if (result === "loss") gameObj.losses = (gameObj.losses || 0) + 1;
        if (result === "tie") gameObj.ties = (gameObj.ties || 0) + 1;

        if (gameId === "numberguess" && extraData.guesses) {
          if (!gameObj.bestGuesses || extraData.guesses < gameObj.bestGuesses) {
            gameObj.bestGuesses = extraData.guesses;
          }
        }

        if (gameId === "rps") {
          if (extraData.streak !== undefined && extraData.streak > (gameObj.maxStreak || 0)) {
            gameObj.maxStreak = extraData.streak;
          }
        }

        if (gameId === "memory" && extraData.time) {
          if (!gameObj.bestTime || extraData.time < gameObj.bestTime) {
            gameObj.bestTime = extraData.time;
          }
        }

        if (gameId === "snake" && extraData.score !== undefined) {
          if (extraData.score > (gameObj.highScore || 0)) {
            gameObj.highScore = extraData.score;
          }
        }

        newStats[gameId] = gameObj;
      }

      return newStats;
    });
  };

  const resetAllStats = () => {
    setStats(initialStats);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  };

  return (
    <ScoreContext.Provider
      value={{
        wins: stats.wins,
        losses: stats.losses,
        ties: stats.ties,
        totalPlayed: stats.totalPlayed,
        stats,
        soundMuted,
        toggleSound,
        recordResult,
        resetAllStats,
        // Legacy setter fallbacks
        setWins: (val) => recordResult(null, "win"),
        setLosses: (val) => recordResult(null, "loss")
      }}
    >
      {children}
    </ScoreContext.Provider>
  );
};