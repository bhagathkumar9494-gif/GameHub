const { Pool } = require("pg");

const isProduction = process.env.NODE_ENV === "production";
const isCloudDb = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost") && !process.env.DATABASE_URL.includes("127.0.0.1");

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: isProduction || isCloudDb ? { rejectUnauthorized: false } : false,
    }
  : {
      user: process.env.PGUSER || "postgres",
      host: process.env.PGHOST || "localhost",
      database: process.env.PGDATABASE || "gameverse",
      password: process.env.PGPASSWORD || "postgres",
      port: parseInt(process.env.PGPORT || "5432", 10),
    };

const pool = new Pool(poolConfig);

pool.on("error", (err) => {
  console.error("Unexpected error on idle PostgreSQL client", err);
});

// Helper function for running parameterized queries
const query = (text, params) => pool.query(text, params);

// Auto-initialize tables if they do not exist
const initDb = async () => {
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const createFavoritesTable = `
    CREATE TABLE IF NOT EXISTS favorites (
      id SERIAL PRIMARY KEY,
      user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      game_id VARCHAR(100) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, game_id)
    );
  `;

  try {
    await pool.query(createUsersTable);
    await pool.query(createFavoritesTable);
    console.log("✅ PostgreSQL tables (users, favorites) verified/created successfully.");
  } catch (error) {
    if (error.code === "ECONNREFUSED") {
      console.error("⚠️ PostgreSQL DB Connection Error: ECONNREFUSED");
      console.error("👉 No PostgreSQL server is running at localhost:5432.");
      console.error("👉 Fix: Start your local PostgreSQL service or paste a free cloud database URL (e.g. Supabase/Neon) into .env!");
    } else {
      console.error("⚠️ PostgreSQL DB Error:", error.message || error);
    }
  }
};

module.exports = {
  pool,
  query,
  initDb,
};
