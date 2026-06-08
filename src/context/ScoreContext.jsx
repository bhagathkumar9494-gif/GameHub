import { createContext, useState } from "react";

export const ScoreContext = createContext();

export const ScoreProvider = ({ children }) => {

  const [wins, setWins] = useState(0);
  const [losses, setLosses] = useState(0);

  return (
    <ScoreContext.Provider
      value={{
        wins,
        losses,
        setWins,
        setLosses
      }}
    >
      {children}
    </ScoreContext.Provider>
  );
};