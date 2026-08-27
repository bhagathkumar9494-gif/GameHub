import React, { useContext } from "react";
import { useHistory } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import GameCard from "../../components/GameCard/GameCard";
import { ScoreContext } from "../../context/ScoreContext";
import { soundManager } from "../../utils/sound";

import "./Home.css";

const Home: React.FC = () => {
  const history = useHistory();
  const { wins, losses, totalPlayed } = useContext(ScoreContext);

  const gamesList = [
    {
      title: "Tic Tac Toe",
      path: "/tictactoe",
      icon: "❌⭕",
      description: "Classic strategy grid! Challenge smart AI or local friends in a battle of tactics.",
      category: "Strategy",
      badgeText: "Popular"
    },
    {
      title: "Number Guess",
      path: "/numberguess",
      icon: "🔢",
      description: "Test your intuition! Use hot/cold clues to crack secret numbers with minimum tries.",
      category: "Puzzle",
      badgeText: "Fun"
    },
    {
      title: "Rock Paper Scissors",
      path: "/rps",
      icon: "✊📄✂️",
      description: "The ultimate showdown! Play classic 3-way or 5-way Rock Paper Scissors Lizard Spock.",
      category: "Action",
      badgeText: "Classic"
    },
    {
      title: "Memory Card Game",
      path: "/memory",
      icon: "🧠",
      description: "Boost your brainpower! Flip matching pairs of emojis with timer and move counters.",
      category: "Puzzle",
      badgeText: "Brain Teaser"
    },
    {
      title: "Snake Game",
      path: "/snake",
      icon: "🐍",
      description: "Retro arcade favourite! Steer the hungry snake, collect golden food, and dodge walls.",
      category: "Arcade",
      badgeText: "Retro"
    }
  ];

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content home-page">
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-badge">⚡ 100% FREE FRONTEND ARCADE</div>
          <h1 className="hero-title">
            WELCOME TO <span className="title-gradient">GAMEVERSE</span>
          </h1>
          <p className="hero-subtitle">
            Play 5+ instant-play browser games with high score tracking, sound effects, and zero lag.
          </p>

          <div className="hero-buttons">
            <button 
              className="btn-primary hero-btn"
              onClick={() => {
                soundManager.playClick();
                history.push("/games");
              }}
            >
              <span>EXPLORE ALL GAMES</span> 🕹️
            </button>
            <button 
              className="btn-secondary hero-btn"
              onClick={() => {
                soundManager.playClick();
                history.push("/stats");
              }}
            >
              <span>VIEW MY STATS</span> 📊
            </button>
          </div>

          {/* Quick Stats Bar */}
          <div className="quick-stats-bar">
            <div className="stat-pill">
              <span className="stat-num">{totalPlayed}</span>
              <span className="stat-label">Total Played</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-pill">
              <span className="stat-num win-text">{wins}</span>
              <span className="stat-label">Victories</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-pill">
              <span className="stat-num loss-text">{losses}</span>
              <span className="stat-label">Defeats</span>
            </div>
          </div>
        </section>

        {/* Featured Games Section */}
        <section className="featured-section">
          <div className="section-header">
            <h2>🕹️ Featured Arcade Games</h2>
            <p>Pick a game and jump straight into action!</p>
          </div>

          <div className="games-grid">
            {gamesList.map((game) => (
              <GameCard
                key={game.title}
                title={game.title}
                path={game.path}
                icon={game.icon}
                description={game.description}
                category={game.category}
                badgeText={game.badgeText}
              />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
