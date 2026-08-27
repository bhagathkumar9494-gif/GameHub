import React, { createContext, useState, useEffect, ReactNode } from "react";
import { soundManager } from "../utils/sound";

export interface GameStats {
  wins: number;
  losses: number;
  ties: number;
  totalPlayed: number;
  tictactoe?: { wins?: number; losses?: number; ties?: number; played?: number };
  numberguess?: { wins?: number; losses?: number; bestGuesses?: number | null; played?: number };
  rps?: { wins?: number; losses?: number; ties?: number; maxStreak?: number; played?: number };
  memory?: { wins?: number; losses?: number; bestTime?: number | null; played?: number };
  snake?: { highScore?: number; played?: number };
  [key: string]: any;
}

export interface ScoreContextType {
  wins: number;
  losses: number;
  ties: number;
  totalPlayed: number;
  stats: GameStats;
  soundMuted: boolean;
  toggleSound: () => void;
  recordResult: (gameId: string | null, result: "win" | "loss" | "tie", extraData?: Record<string, any>) => void;
  resetAllStats: () => void;
  setWins: (val?: any) => void;
  setLosses: (val?: any) => void;
}

export const ScoreContext = createContext<ScoreContextType>({} as ScoreContextType);

const STORAGE_KEY = "gameverse_stats_v2";

const initialStats: GameStats = {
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

interface ScoreProviderProps {
  children: ReactNode;
}

export const ScoreProvider: React.FC<ScoreProviderProps> = ({ children }) => {
  const [stats, setStats] = useState<GameStats>(() => {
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

  const [soundMuted, setSoundMuted] = useState<boolean>(false);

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

  const recordResult = (gameId: string | null, result: "win" | "loss" | "tie", extraData: Record<string, any> = {}) => {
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
        gameObj.played = (gameObj.played || 0) + 1;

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
        setWins: () => recordResult(null, "win"),
        setLosses: () => recordResult(null, "loss")
      }}
    >
      {children}
    </ScoreContext.Provider>
  );
};
