import React, { useContext, MouseEvent } from "react";
import { useHistory } from "react-router-dom";
import { soundManager } from "../../utils/sound";
import { AuthContext } from "../../context/AuthContext";
import "./GameCard.css";

export interface GameCardProps {
  gameId?: string;
  title: string;
  path: string;
  icon?: string;
  description?: string;
  category?: string;
  badgeText?: string;
}

const GameCard: React.FC<GameCardProps> = ({ gameId, title, path, icon, description, category, badgeText }) => {
  const history = useHistory();
  const { isFavorite, toggleFavorite, isAuthenticated, openAuthModal } = useContext(AuthContext);

  // Derive game identifier from prop or title
  const id = gameId || title.toLowerCase().replace(/\s+/g, "");
  const favorited = isFavorite(id);

  const handlePlay = () => {
    soundManager.playClick();
    if (!isAuthenticated) {
      openAuthModal("login", "Please login or create an account to play games!");
      return;
    }
    history.push(path);
  };

  const handleFavClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    soundManager.playClick();
    toggleFavorite(id);
  };

  return (
    <div className="game-card" onClick={handlePlay}>
      <div className="game-card-top-actions">
        {badgeText && <span className="game-badge">{badgeText}</span>}
        <button
          className={`favorite-btn ${favorited ? "is-favorite" : ""}`}
          onClick={handleFavClick}
          title={favorited ? "Remove from Favorites" : "Add to Favorites"}
          aria-label="Toggle Favorite"
        >
          {favorited ? "❤️" : "🤍"}
        </button>
      </div>

      <div className="game-card-icon-wrapper">
        <span className="game-card-icon">{icon || "🎮"}</span>
      </div>

      <div className="game-card-content">
        <div className="game-card-header">
          <h3>{title}</h3>
          {category && <span className="category-pill">{category}</span>}
        </div>

        <p className="game-card-desc">
          {description || "Challenge yourself and test your skills in this classic arcade game!"}
        </p>

        <button className="play-button" onClick={(e: MouseEvent<HTMLButtonElement>) => { e.stopPropagation(); handlePlay(); }}>
          <span>PLAY NOW</span>
          <span className="arrow-icon">▶</span>
        </button>
      </div>
    </div>
  );
};

export default GameCard;
