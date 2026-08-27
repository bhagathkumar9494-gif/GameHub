import React, { useContext, useState } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import { ScoreContext } from "../../context/ScoreContext";
import { soundManager } from "../../utils/sound";
import "./Stats.css";

const Stats: React.FC = () => {
  const { stats, wins, losses, ties, totalPlayed, resetAllStats } = useContext(ScoreContext);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);

  const winRate = totalPlayed > 0 ? ((wins / totalPlayed) * 100).toFixed(1) : "0";

  // Chart data for Win/Loss/Tie Pie
  const pieData = [
    { name: "Victories", value: wins, color: "#00ff88" },
    { name: "Defeats", value: losses, color: "#ff007f" },
    { name: "Ties", value: ties, color: "#00f2fe" }
  ].filter(d => d.value > 0);

  // Bar chart data per game
  const barData = [
    { name: "Tic Tac Toe", Wins: stats.tictactoe?.wins || 0, Losses: stats.tictactoe?.losses || 0 },
    { name: "Number Guess", Wins: stats.numberguess?.wins || 0, Losses: stats.numberguess?.losses || 0 },
    { name: "RPS", Wins: stats.rps?.wins || 0, Losses: stats.rps?.losses || 0 },
    { name: "Memory", Wins: stats.memory?.wins || 0, Losses: stats.memory?.losses || 0 }
  ];

  // Achievements system
  const achievements = [
    {
      id: 1,
      title: "First Blood 🩸",
      desc: "Win your very first game",
      unlocked: wins >= 1
    },
    {
      id: 2,
      title: "Arcade Apprentice 🕹️",
      desc: "Play at least 10 games total",
      unlocked: totalPlayed >= 10
    },
    {
      id: 3,
      title: "Rock-Paper Master ✊",
      desc: "Achieve a win streak of 3+ in RPS",
      unlocked: (stats.rps?.maxStreak || 0) >= 3
    },
    {
      id: 4,
      title: "Snake Champion 🐍",
      desc: "Score 100+ points in Snake Game",
      unlocked: (stats.snake?.highScore || 0) >= 100
    },
    {
      id: 5,
      title: "Memory Wizard 🧠",
      desc: "Complete Memory Game in under 30 seconds",
      unlocked: !!(stats.memory?.bestTime && stats.memory.bestTime <= 30)
    }
  ];

  const handleReset = () => {
    soundManager.playClick();
    resetAllStats();
    setShowResetConfirm(false);
  };

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content stats-page">
        <div className="stats-header">
          <h1>📊 Player Dashboard & Analytics</h1>
          <p>Track your gaming progress, win rates, and arcade achievements.</p>
        </div>

        {/* Global Summary Cards */}
        <div className="summary-cards">
          <div className="summary-card">
            <span className="card-icon">🎮</span>
            <div className="card-info">
              <span className="card-value">{totalPlayed}</span>
              <span className="card-label">Total Games Played</span>
            </div>
          </div>

          <div className="summary-card win-card">
            <span className="card-icon">🏆</span>
            <div className="card-info">
              <span className="card-value">{wins}</span>
              <span className="card-label">Victories</span>
            </div>
          </div>

          <div className="summary-card loss-card">
            <span className="card-icon">❌</span>
            <div className="card-info">
              <span className="card-value">{losses}</span>
              <span className="card-label">Defeats</span>
            </div>
          </div>

          <div className="summary-card rate-card">
            <span className="card-icon">📈</span>
            <div className="card-info">
              <span className="card-value">{winRate}%</span>
              <span className="card-label">Win Rate</span>
            </div>
          </div>
        </div>

        {/* Analytics Charts */}
        <div className="charts-grid">
          <div className="chart-panel glass-panel">
            <h3>Overall Outcomes</h3>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }: { name?: string; percent?: number }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => [value, "Games"]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="no-chart-data">Play games to view overall outcome charts!</div>
            )}
          </div>

          <div className="chart-panel glass-panel">
            <h3>Wins vs Losses per Game</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#8a99ad" />
                <YAxis allowDecimals={false} stroke="#8a99ad" />
                <Tooltip contentStyle={{ background: "#121629", borderColor: "#00f2fe", borderRadius: 8 }} />
                <Legend />
                <Bar dataKey="Wins" fill="#00ff88" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Losses" fill="#ff007f" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed Game Performance */}
        <div className="game-breakdown-section">
          <h2>🕹️ Detailed Game Breakdown</h2>
          <div className="breakdown-grid">
            <div className="breakdown-card glass-panel">
              <div className="breakdown-title">
                <span>❌⭕</span> Tic Tac Toe
              </div>
              <div className="breakdown-stats">
                <div><span>Wins:</span> <strong>{stats.tictactoe?.wins || 0}</strong></div>
                <div><span>Losses:</span> <strong>{stats.tictactoe?.losses || 0}</strong></div>
                <div><span>Ties:</span> <strong>{stats.tictactoe?.ties || 0}</strong></div>
              </div>
            </div>

            <div className="breakdown-card glass-panel">
              <div className="breakdown-title">
                <span>🔢</span> Number Guess
              </div>
              <div className="breakdown-stats">
                <div><span>Wins:</span> <strong>{stats.numberguess?.wins || 0}</strong></div>
                <div><span>Best Guesses:</span> <strong>{stats.numberguess?.bestGuesses || "N/A"}</strong></div>
              </div>
            </div>

            <div className="breakdown-card glass-panel">
              <div className="breakdown-title">
                <span>✊📄✂️</span> Rock Paper Scissors
              </div>
              <div className="breakdown-stats">
                <div><span>Wins:</span> <strong>{stats.rps?.wins || 0}</strong></div>
                <div><span>Losses:</span> <strong>{stats.rps?.losses || 0}</strong></div>
                <div><span>Max Win Streak:</span> <strong>{stats.rps?.maxStreak || 0}</strong></div>
              </div>
            </div>

            <div className="breakdown-card glass-panel">
              <div className="breakdown-title">
                <span>🧠</span> Memory Game
              </div>
              <div className="breakdown-stats">
                <div><span>Wins:</span> <strong>{stats.memory?.wins || 0}</strong></div>
                <div><span>Best Time:</span> <strong>{stats.memory?.bestTime ? `${stats.memory.bestTime}s` : "N/A"}</strong></div>
              </div>
            </div>

            <div className="breakdown-card glass-panel">
              <div className="breakdown-title">
                <span>🐍</span> Snake Game
              </div>
              <div className="breakdown-stats">
                <div><span>High Score:</span> <strong>{stats.snake?.highScore || 0}</strong></div>
                <div><span>Total Played:</span> <strong>{stats.snake?.played || 0}</strong></div>
              </div>
            </div>
          </div>
        </div>

        {/* Achievements Section */}
        <div className="achievements-section">
          <h2>🏅 Arcade Achievements</h2>
          <div className="achievements-grid">
            {achievements.map((ach) => (
              <div key={ach.id} className={`achievement-card glass-panel ${ach.unlocked ? "unlocked" : "locked"}`}>
                <div className="achievement-status">{ach.unlocked ? "✅ UNLOCKED" : "🔒 LOCKED"}</div>
                <h3>{ach.title}</h3>
                <p>{ach.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Reset Action */}
        <div className="reset-section">
          {!showResetConfirm ? (
            <button className="btn-secondary reset-btn" onClick={() => setShowResetConfirm(true)}>
              🗑️ Reset All Player Stats
            </button>
          ) : (
            <div className="reset-confirm-box">
              <p>Are you sure you want to reset all wins, losses, and achievements?</p>
              <div className="confirm-btns">
                <button className="btn-primary danger-btn" onClick={handleReset}>Yes, Reset Everything</button>
                <button className="btn-secondary" onClick={() => setShowResetConfirm(false)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Stats;
