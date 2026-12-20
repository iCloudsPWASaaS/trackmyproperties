import pg from "pg";

const { Pool } = pg;

const connStr = process.env.DATABASE_URL || "";
const needsSsl = connStr.includes("sslmode=") || (connStr.length > 0 && !connStr.includes("localhost") && !connStr.includes("127.0.0.1"));
const pool = new Pool({
  connectionString: connStr.replace(/([?&])sslmode=[^&]+(&?)/, "$1").replace(/[?&]$/, ""),
  ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
  max: 5,
});

const schema = process.env.DB_SCHEMA || "public";

export async function query<T = any>(text: string, params?: any[]) {
  const client = await pool.connect();
  try {
    await client.query(`SET search_path TO ${schema.replace(/[^a-zA-Z0-9_]/g, "")}, public`);
    const res = await client.query(text, params);
    return res as { rows: T[]; rowCount: number | null };
  } finally {
    client.release();
  }
}

export async function initDb() {
  const s = schema.replace(/[^a-zA-Z0-9_]/g, "");
  await query(`CREATE SCHEMA IF NOT EXISTS ${s}`);
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      property_count TEXT DEFAULT '',
      marketing_opt_in BOOLEAN DEFAULT FALSE,
      plan TEXT NOT NULL DEFAULT 'founding',
      plan_status TEXT NOT NULL DEFAULT 'trialing',
      billing_email TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS plan TEXT NOT NULL DEFAULT 'founding'`);
  await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_status TEXT NOT NULL DEFAULT 'trialing'`);
  await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS billing_email TEXT`);
  await query(`
    CREATE TABLE IF NOT EXISTS portfolios (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS files (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      property_id TEXT,
      kind TEXT NOT NULL DEFAULT 'document',
      name TEXT NOT NULL,
      storage_key TEXT NOT NULL,
      url TEXT NOT NULL,
      size INTEGER,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS api_keys (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL DEFAULT 'Default key',
      key_prefix TEXT NOT NULL,
      key_hash TEXT NOT NULL UNIQUE,
      last4 TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_used_at TIMESTAMPTZ
    )
  `);
  await query(`CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON api_keys(user_id)`);
}
