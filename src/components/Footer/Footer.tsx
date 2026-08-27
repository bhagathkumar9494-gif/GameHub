import React from "react";
import "./Footer.css";

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p className="footer-title">🎮 <span>GAME</span>VERSE ARCADE</p>
        <p className="footer-subtitle">Built with React & Web Audio API • 100% Frontend Arcade Games</p>
        <div className="footer-links">
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Back to Top ⬆️</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
