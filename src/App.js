import AppRouter from "./routes/AppRouter";
import { ScoreProvider } from "./context/ScoreContext";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <AuthProvider>
      <ScoreProvider>
        <AppRouter />
      </ScoreProvider>
    </AuthProvider>
  );
}

export default App;