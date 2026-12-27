import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Пул подключений к локальной базе данных PostgreSQL
export const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE || 'paperis_local',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
});

export function query(text, params) {
  return pool.query(text, params);
}

export async function checkConnection() {
  const res = await pool.query('SELECT NOW() AS now');
  return res.rows[0]?.now;
}
