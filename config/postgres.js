import pg from "pg";

const { Pool } = pg;

// One shared connection pool for the whole app.
// Reads DATABASE_URL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Create the posts table if it doesn't exist yet
export const initPostgres = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id         SERIAL PRIMARY KEY,
      title      VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  // Seed a few rows the first time so the app isn't empty
  const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM posts");
  if (rows[0].count === 0) {
    await pool.query("INSERT INTO posts (title) VALUES ($1), ($2), ($3)", [
      "Post One",
      "Post Two",
      "Post Three",
    ]);
  }

  console.log("PostgreSQL connected".cyan);
};

export default pool;
