import React from "react";
import AppRouter from "./routes/AppRouter";
import { ScoreProvider } from "./context/ScoreContext";
import { AuthProvider } from "./context/AuthContext";

const App: React.FC = () => {
  return (
    <AuthProvider>
      <ScoreProvider>
        <AppRouter />
      </ScoreProvider>
    </AuthProvider>
  );
};

export default App;
