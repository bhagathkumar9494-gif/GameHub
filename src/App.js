import AppRouter from "./routes/AppRouter";
import { ScoreProvider } from "./context/ScoreContext";

function App() {
  return (
    <ScoreProvider>
      <AppRouter />
    </ScoreProvider>
  );
}

export default App;