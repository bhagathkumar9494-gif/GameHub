const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const app = require("./app");
const { initDb } = require("./db");

const PORT = process.env.PORT || 5000;

// Initialize Database & Start Server
initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 GamesHub Backend Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server due to DB initialization error:", err);
    // Still start server to serve auth/error messages if DB is initializing later
    app.listen(PORT, () => {
      console.log(`🚀 GamesHub Backend Server running on http://localhost:${PORT} (DB Offline)`);
    });
  });
