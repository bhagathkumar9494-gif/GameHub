import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { ScoreContext } from "../../context/ScoreContext";
import "./Navbar.css";

function Navbar() {
  const location = useLocation();
  const { wins, soundMuted, toggleSound } = useContext(ScoreContext);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🎮</span>
          <span className="logo-text">GAME<span className="logo-highlight">VERSE</span></span>
        </Link>

        <div className="nav-links">
          <Link to="/" className={`nav-item ${isActive("/") ? "active" : ""}`}>
            🏠 Home
          </Link>
          <Link to="/games" className={`nav-item ${isActive("/games") || (location.pathname !== "/" && location.pathname !== "/stats") ? "active" : ""}`}>
            🕹️ Games
          </Link>
          <Link to="/stats" className={`nav-item ${isActive("/stats") ? "active" : ""}`}>
            📊 Stats
          </Link>
        </div>

        <div className="nav-actions">
          <div className="wins-badge" title="Total Wins">
            🏆 <span>{wins}</span> Wins
          </div>

          <button 
            className="sound-toggle-btn"
            onClick={toggleSound}
            title={soundMuted ? "Unmute Sound" : "Mute Sound"}
            aria-label="Toggle Sound"
          >
            {soundMuted ? "🔇" : "🔊"}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;