import { useHistory } from "react-router-dom";
import "./GameCard.css";

function GameCard({ title, path }) {

 const history = useHistory();

 return (
  <div className="game-card">

   <h3>{title}</h3>

   <button
    onClick={() => history.push(path)}
   >
    Play Now
   </button>

  </div>
 );
}

export default GameCard;