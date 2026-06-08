import {
 BrowserRouter,
 Switch,
 Route
} from "react-router-dom";

import Home from "../pages/Home/Home";
import Games from "../pages/Games/Games";
import Stats from "../pages/Stats/Stats";

import TicTacToe from "../games/TicTacToe/TicTacToe";
import NumberGuess from "../games/NumberGuess/NumberGuess";
import RockPaperScissors from "../games/RockPaperScissors/RockPaperScissors";
import MemoryGame from "../games/MemoryGame/MemoryGame";
import SnakeGame from "../games/SnakeGame/SnakeGame";

function AppRouter() {
 return (
  <BrowserRouter>

   <Switch>

    <Route exact path="/" component={Home} />

    <Route exact path="/games" component={Games} />

    <Route exact path="/stats" component={Stats} />

    <Route exact path="/tictactoe" component={TicTacToe} />

    <Route exact path="/numberguess" component={NumberGuess} />

    <Route exact path="/rps" component={RockPaperScissors} />

    <Route exact path="/memory" component={MemoryGame} />

    <Route exact path="/snake" component={SnakeGame} />

   </Switch>

  </BrowserRouter>
 );
}

export default AppRouter;