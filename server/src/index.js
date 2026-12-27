import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { checkConnection } from './db/postgres.js';
import newsRoutes from './routes/newsRoutes.js';
import supportRoutes from './routes/supportRoutes.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 4000);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  })
);
app.use(express.json());

// Проверка состояния сервера и подключения к локальной PostgreSQL
app.get('/api/health', async (_req, res) => {
  try {
    const now = await checkConnection();
    res.json({ ok: true, database: 'postgresql', time: now });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.use('/api', newsRoutes);
app.use('/api', supportRoutes);

// Централизованный обработчик ошибок
app.use((err, _req, res, _next) => {
  console.error('Ошибка сервера:', err);
  res.status(500).json({
    error: 'Внутренняя ошибка сервера.',
  });
});

app.listen(PORT, () => {
  console.log(`Сервер Paperis запущен: http://localhost:${PORT}`);
});
