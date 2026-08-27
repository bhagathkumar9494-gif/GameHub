import React, { useState, useContext, useEffect } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import { ScoreContext } from "../../context/ScoreContext";
import { soundManager } from "../../utils/sound";
import "./TicTacToe.css";

const WINNING_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

type PlayerSymbol = "X" | "O";
type CellValue = PlayerSymbol | null;

interface WinResult {
  winner: PlayerSymbol | "Tie";
  combo: number[] | null;
}

const TicTacToe: React.FC = () => {
  const { recordResult } = useContext(ScoreContext);

  const [board, setBoard] = useState<CellValue[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState<boolean>(true);
  const [vsAI, setVsAI] = useState<boolean>(true);
  const [aiDifficulty, setAiDifficulty] = useState<"easy" | "smart">("smart");
  const [playerSymbol] = useState<PlayerSymbol>("X");
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [winner, setWinner] = useState<PlayerSymbol | "Tie" | null>(null);
  
  const [scores, setScores] = useState<{ X: number; O: number; ties: number }>({ X: 0, O: 0, ties: 0 });

  const aiSymbol: PlayerSymbol = playerSymbol === "X" ? "O" : "X";
  const isAiTurn = vsAI && ((isXNext && playerSymbol === "O") || (!isXNext && playerSymbol === "X"));

  // Check winner helper
  const checkWinner = (currentBoard: CellValue[]): WinResult | null => {
    for (let combo of WINNING_COMBOS) {
      const [a, b, c] = combo;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a] as PlayerSymbol, combo };
      }
    }
    if (currentBoard.every((cell) => cell !== null)) {
      return { winner: "Tie", combo: null };
    }
    return null;
  };

  // Minimax algorithm for unbeatable AI
  const minimax = (tempBoard: CellValue[], depth: number, isMaximizing: boolean): number => {
    const result = checkWinner(tempBoard);
    if (result) {
      if (result.winner === aiSymbol) return 10 - depth;
      if (result.winner === playerSymbol) return depth - 10;
      if (result.winner === "Tie") return 0;
    }

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (tempBoard[i] === null) {
          tempBoard[i] = aiSymbol;
          let score = minimax(tempBoard, depth + 1, false);
          tempBoard[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (tempBoard[i] === null) {
          tempBoard[i] = playerSymbol;
          let score = minimax(tempBoard, depth + 1, true);
          tempBoard[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  };

  const getBestMove = (currentBoard: CellValue[]): number | null => {
    if (aiDifficulty === "easy") {
      const available = currentBoard.map((val, idx) => (val === null ? idx : null)).filter((v): v is number => v !== null);
      if (available.length === 0) return null;
      return available[Math.floor(Math.random() * available.length)];
    }

    let bestScore = -Infinity;
    let move: number | null = null;
    for (let i = 0; i < 9; i++) {
      if (currentBoard[i] === null) {
        currentBoard[i] = aiSymbol;
        let score = minimax(currentBoard, 0, false);
        currentBoard[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  };

  // AI Move Effect
  useEffect(() => {
    if (isAiTurn && !winner) {
      const timer = setTimeout(() => {
        const moveIndex = getBestMove(board);
        if (moveIndex !== null && moveIndex !== undefined) {
          handleCellClick(moveIndex, true);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isXNext, winner, vsAI, board]);

  const handleCellClick = (index: number, isAi: boolean = false) => {
    if (board[index] || winner || (isAiTurn && !isAi)) return;

    soundManager.playMove();

    const newBoard = [...board];
    const currentTurnSymbol: PlayerSymbol = isXNext ? "X" : "O";
    newBoard[index] = currentTurnSymbol;
    setBoard(newBoard);

    const winResult = checkWinner(newBoard);

    if (winResult) {
      setWinner(winResult.winner);
      if (winResult.combo) setWinningLine(winResult.combo);

      if (winResult.winner === "Tie") {
        setScores((prev) => ({ ...prev, ties: prev.ties + 1 }));
        recordResult("tictactoe", "tie");
      } else {
        const wSymbol = winResult.winner;
        setScores((prev) => ({ ...prev, [wSymbol]: prev[wSymbol] + 1 }));
        if (vsAI) {
          if (winResult.winner === playerSymbol) {
            recordResult("tictactoe", "win");
          } else {
            recordResult("tictactoe", "loss");
          }
        } else {
          // 2 Player mode
          recordResult("tictactoe", "win");
        }
      }
    } else {
      setIsXNext(!isXNext);
    }
  };

  const resetGame = () => {
    soundManager.playClick();
    setBoard(Array(9).fill(null));
    setWinner(null);
    setWinningLine(null);
    setIsXNext(true);
  };

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content tictactoe-page">
        <div className="game-header">
          <h1>❌⭕ Tic Tac Toe</h1>
          <p>Get 3 in a row to win! Play vs Smart AI or local partner.</p>
        </div>

        {/* Controls Bar */}
        <div className="game-controls glass-panel">
          <div className="control-group">
            <label>Mode:</label>
            <button
              className={`control-btn ${vsAI ? "active" : ""}`}
              onClick={() => { setVsAI(true); resetGame(); }}
            >
              🤖 VS AI
            </button>
            <button
              className={`control-btn ${!vsAI ? "active" : ""}`}
              onClick={() => { setVsAI(false); resetGame(); }}
            >
              👥 2-Player
            </button>
          </div>

          {vsAI && (
            <div className="control-group">
              <label>AI Level:</label>
              <button
                className={`control-btn ${aiDifficulty === "easy" ? "active" : ""}`}
                onClick={() => { setAiDifficulty("easy"); resetGame(); }}
              >
                🐣 Easy
              </button>
              <button
                className={`control-btn ${aiDifficulty === "smart" ? "active" : ""}`}
                onClick={() => { setAiDifficulty("smart"); resetGame(); }}
              >
                🧠 Unbeatable
              </button>
            </div>
          )}
        </div>

        {/* Score Board */}
        <div className="scoreboard glass-panel">
          <div className={`score-box ${isXNext && !winner ? "highlight" : ""}`}>
            <span className="score-symbol x-color">X</span>
            <span className="score-val">{scores.X}</span>
          </div>
          <div className="score-box">
            <span className="score-label">TIES</span>
            <span className="score-val">{scores.ties}</span>
          </div>
          <div className={`score-box ${!isXNext && !winner ? "highlight" : ""}`}>
            <span className="score-symbol o-color">O</span>
            <span className="score-val">{scores.O}</span>
          </div>
        </div>

        {/* Turn Indicator */}
        <div className="status-indicator">
          {winner ? (
            winner === "Tie" ? (
              <span className="status-text tie-text">🤝 IT'S A DRAW!</span>
            ) : (
              <span className="status-text win-text">
                🎉 PLAYER {winner} WINS!
              </span>
            )
          ) : (
            <span className="status-text">
              Current Turn: <strong className={isXNext ? "x-color" : "o-color"}>{isXNext ? "X" : "O"}</strong>
              {isAiTurn && " (AI thinking...)"}
            </span>
          )}
        </div>

        {/* 3x3 Grid Board */}
        <div className="tictactoe-board">
          {board.map((cell, idx) => {
            const isWinningCell = winningLine && winningLine.includes(idx);
            return (
              <button
                key={idx}
                className={`cell ${cell ? cell.toLowerCase() : ""} ${isWinningCell ? "win-cell" : ""}`}
                onClick={() => handleCellClick(idx)}
                disabled={cell !== null || winner !== null || isAiTurn}
              >
                {cell}
              </button>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="board-actions">
          <button className="btn-primary" onClick={resetGame}>
            🔄 Reset Board
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TicTacToe;
