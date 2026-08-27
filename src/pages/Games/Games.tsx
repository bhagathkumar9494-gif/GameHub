import React, { useState, useContext } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import GameCard from "../../components/GameCard/GameCard";
import { AuthContext } from "../../context/AuthContext";
import "./Games.css";

const Games: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const { favorites } = useContext(AuthContext);

  const allGames = [
    {
      gameId: "tictactoe",
      title: "Tic Tac Toe",
      path: "/tictactoe",
      icon: "❌⭕",
      description: "Tactical 3x3 grid battle! Play against impossible AI or local friend.",
      category: "Strategy",
      badgeText: "PvP / AI"
    },
    {
      gameId: "numberguess",
      title: "Number Guess",
      path: "/numberguess",
      icon: "🔢",
      description: "Guess the hidden number with hot/cold closeness feedback & hints.",
      category: "Puzzle",
      badgeText: "Hints"
    },
    {
      gameId: "rps",
      title: "Rock Paper Scissors",
      path: "/rps",
      icon: "✊📄✂️",
      description: "Rock Paper Scissors with bonus Rock-Paper-Scissors-Lizard-Spock mode!",
      category: "Action",
      badgeText: "Modes"
    },
    {
      gameId: "memory",
      title: "Memory Card Game",
      path: "/memory",
      icon: "🧠",
      description: "Flip, remember, and match cards in minimum time and moves.",
      category: "Puzzle",
      badgeText: "Brain"
    },
    {
      gameId: "snake",
      title: "Snake Game",
      path: "/snake",
      icon: "🐍",
      description: "Guide the snake, eat neon apples, avoid collision, set high scores.",
      category: "Arcade",
      badgeText: "Classic"
    }
  ];

  const categories = ["All", "❤️ Favorites", "Strategy", "Puzzle", "Action", "Arcade"];

  const filteredGames = allGames.filter((game) => {
    let matchesCategory = false;
    if (activeCategory === "All") {
      matchesCategory = true;
    } else if (activeCategory === "❤️ Favorites") {
      matchesCategory = favorites.includes(game.gameId);
    } else {
      matchesCategory = game.category === activeCategory;
    }

    const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          game.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content games-page">
        <div className="games-header">
          <h1>🕹️ Arcade Game Library</h1>
          <p>Select any game below to start playing instantly.</p>
        </div>

        {/* Filters and Search Bar */}
        <div className="filters-container">
          <div className="category-tabs">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`tab-btn ${activeCategory === cat ? "active" : ""}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search games..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="clear-search" onClick={() => setSearchQuery("")}>✕</button>
            )}
          </div>
        </div>

        {/* Games Grid */}
        {filteredGames.length > 0 ? (
          <div className="games-grid">
            {filteredGames.map((game) => (
              <GameCard
                key={game.gameId}
                gameId={game.gameId}
                title={game.title}
                path={game.path}
                icon={game.icon}
                description={game.description}
                category={game.category}
                badgeText={game.badgeText}
              />
            ))}
          </div>
        ) : (
          <div className="no-games-found">
            <span className="empty-icon">🎮</span>
            <h3>
              {activeCategory === "❤️ Favorites" && favorites.length === 0
                ? "No favorite games saved yet! Click the heart icon on any game to save it."
                : `No games found matching "${searchQuery}"`}
            </h3>
            <button className="btn-secondary" onClick={() => { setSearchQuery(""); setActiveCategory("All"); }}>
              Reset Filters
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Games;
