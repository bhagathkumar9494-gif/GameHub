import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import GameCard from "../../components/GameCard/GameCard";

import "./Games.css";

function Games() {

 return (
  <>
   <Navbar />

   <div className="games-container">

    <GameCard
      title="Tic Tac Toe"
      path="/tictactoe"
    />

    <GameCard
      title="Number Guess"
      path="/numberguess"
    />

    <GameCard
      title="Rock Paper Scissors"
      path="/rps"
    />

    <GameCard
      title="Memory Game"
      path="/memory"
    />

    <GameCard
      title="Snake Game"
      path="/snake"
    />

   </div>

   <Footer />
  </>
 );
}

export default Games;