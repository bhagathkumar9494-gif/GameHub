import { Pool, QueryResult } from "pg";

let rawDbUrl = process.env.DATABASE_URL || "";

// Transform Supabase direct IPv6 domain to IPv4 Pooler host to fix local ENETUNREACH errors
if (rawDbUrl.includes("db.xqshxdwtknufrrrfusiy.supabase.co")) {
  rawDbUrl = rawDbUrl
    .replace("db.xqshxdwtknufrrrfusiy.supabase.co:5432", "aws-0-ap-southeast-2.pooler.supabase.com:6543")
    .replace("db.xqshxdwtknufrrrfusiy.supabase.co", "aws-0-ap-southeast-2.pooler.supabase.com:6543")
    .replace("postgres://postgres:", "postgres://postgres.xqshxdwtknufrrrfusiy:")
    .replace("postgresql://postgres:", "postgres://postgres.xqshxdwtknufrrrfusiy:");
}

const isProduction = process.env.NODE_ENV === "production";
const isCloudDb = rawDbUrl.includes("supabase") || rawDbUrl.includes("render") || rawDbUrl.includes("pooler");

const poolConfig = rawDbUrl
  ? {
      connectionString: rawDbUrl,
      ssl: isProduction || isCloudDb ? { rejectUnauthorized: false } : false,
    }
  : {
      user: process.env.PGUSER || "postgres",
      host: process.env.PGHOST || "localhost",
      database: process.env.PGDATABASE || "gameverse",
      password: process.env.PGPASSWORD || "postgres",
      port: parseInt(process.env.PGPORT || "5432", 10),
    };

export const pool = new Pool(poolConfig);

pool.on("error", (err: Error) => {
  console.error("Unexpected error on idle PostgreSQL client", err);
});

// Helper function for running parameterized queries
export const query = (text: string, params?: any[]): Promise<QueryResult<any>> => pool.query(text, params);

// Auto-initialize tables if they do not exist
export const initDb = async (): Promise<void> => {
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
    console.log("✅ PostgreSQL tables (users, favorites) verified/created successfully on Supabase!");
  } catch (error: any) {
    console.error("⚠️ PostgreSQL DB Error:", error.message || error);
  }
};
