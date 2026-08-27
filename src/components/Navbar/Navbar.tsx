import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { ScoreContext } from "../../context/ScoreContext";
import { AuthContext } from "../../context/AuthContext";
import AuthModal from "../AuthModal/AuthModal";
import "./Navbar.css";

const Navbar: React.FC = () => {
  const location = useLocation();
  const { wins, soundMuted, toggleSound } = useContext(ScoreContext);
  const { user, isAuthenticated, openAuthModal, logout } = useContext(AuthContext);

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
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

            {isAuthenticated && user ? (
              <div className="user-profile-menu">
                <div className="user-badge" title={user.email}>
                  <span className="avatar-circle">{user.name ? user.name.charAt(0).toUpperCase() : "👤"}</span>
                  <span className="user-name">{user.name}</span>
                </div>
                <button className="auth-btn logout-btn" onClick={logout} title="Sign Out">
                  Logout 🚪
                </button>
              </div>
            ) : (
              <button className="auth-btn login-btn" onClick={() => openAuthModal("login")}>
                Login 🔑
              </button>
            )}
          </div>
        </div>
      </nav>
      <AuthModal />
    </>
  );
};

export default Navbar;
