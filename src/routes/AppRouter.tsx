import React from "react";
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
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>

      <Switch>

        <Route exact path="/" component={Home} />

        <Route exact path="/games" component={Games} />

        <ProtectedRoute exact path="/stats" component={Stats} />

        <ProtectedRoute exact path="/tictactoe" component={TicTacToe} />

        <ProtectedRoute exact path="/numberguess" component={NumberGuess} />

        <ProtectedRoute exact path="/rps" component={RockPaperScissors} />

        <ProtectedRoute exact path="/memory" component={MemoryGame} />

        <ProtectedRoute exact path="/snake" component={SnakeGame} />

      </Switch>

    </BrowserRouter>
  );
};

export default AppRouter;
