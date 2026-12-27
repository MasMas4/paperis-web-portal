import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './postgres.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDatabase() {
  const sqlDir = path.resolve(__dirname, '../../sql');
  const schemaSql = await fs.readFile(path.join(sqlDir, 'schema.sql'), 'utf-8');
  const seedSql = await fs.readFile(path.join(sqlDir, 'seed.sql'), 'utf-8');

  console.log('Подключение к PostgreSQL...');
  await pool.query(schemaSql);
  console.log('Таблицы (news, news_comments, faq, support_tickets) успешно созданы или уже существуют.');

  await pool.query(seedSql);
  console.log('Начальные данные (seed.sql) успешно загружены.');
}

initDatabase()
  .catch((err) => {
    console.error('Ошибка инициализации базы данных:', err.message);
    if (err.code === '3D000') {
      console.error(
        `База данных "${process.env.PGDATABASE || 'paperis_local'}" не найдена. Создайте её в pgAdmin или через CREATE DATABASE paperis_local;`
      );
    }
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
