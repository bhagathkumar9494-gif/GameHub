import { useHistory } from "react-router-dom";
import { soundManager } from "../../utils/sound";
import "./GameCard.css";

function GameCard({ title, path, icon, description, category, badgeText }) {
  const history = useHistory();

  const handlePlay = () => {
    soundManager.playClick();
    history.push(path);
  };

  return (
    <div className="game-card" onClick={handlePlay}>
      {badgeText && <span className="game-badge">{badgeText}</span>}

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

        <button className="play-button" onClick={(e) => { e.stopPropagation(); handlePlay(); }}>
          <span>PLAY NOW</span>
          <span className="arrow-icon">▶</span>
        </button>
      </div>
    </div>
  );
}

export default GameCard;