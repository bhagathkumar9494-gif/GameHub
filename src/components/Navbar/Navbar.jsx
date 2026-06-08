import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">

      <h2>🎮 GameVerse</h2>

      <div className="nav-links">

        <Link to="/">Home</Link>

        <Link to="/games">Games</Link>

        <Link to="/stats">Stats</Link>

      </div>

    </nav>
  );
}

export default Navbar;