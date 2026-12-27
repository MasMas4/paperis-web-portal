import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import {
  addCommentReply,
  createComment,
  createNews,
  deleteNews,
  getNewsBySlug,
  listComments,
  listNews,
  toggleCommentLike,
  updateNews,
} from '../services/newsService.js';

const router = Router();

// Публичные маршруты новостей (Read)
router.get('/news', async (_req, res, next) => {
  try {
    const items = await listNews();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.get('/news/:slug', async (req, res, next) => {
  try {
    const item = await getNewsBySlug(req.params.slug);
    if (!item) {
      return res.status(404).json({ error: 'Новость не найдена.' });
    }
    return res.json(item);
  } catch (err) {
    return next(err);
  }
});

// Административные маршруты новостей (Create / Update / Delete)
router.post('/news', requireAdmin, async (req, res, next) => {
  try {
    const { title, summary } = req.body || {};
    if (!title?.trim() || !summary?.trim()) {
      return res.status(400).json({ error: 'Укажите заголовок и краткое описание новости.' });
    }
    const created = await createNews(req.body);
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

router.put('/news/:slug', requireAdmin, async (req, res, next) => {
  try {
    const updated = await updateNews(req.params.slug, req.body || {});
    if (!updated) {
      return res.status(404).json({ error: 'Новость не найдена.' });
    }
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

router.delete('/news/:slug', requireAdmin, async (req, res, next) => {
  try {
    const removed = await deleteNews(req.params.slug);
    if (!removed) {
      return res.status(404).json({ error: 'Новость не найдена.' });
    }
    return res.json({ ok: true, slug: req.params.slug });
  } catch (err) {
    return next(err);
  }
});

// Комментарии, лайки и ответы
router.get('/comments', async (req, res, next) => {
  try {
    const items = await listComments(req.query.slug || null);
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/news/:slug/comments', async (req, res, next) => {
  try {
    const { authorName, authorEmail, text } = req.body || {};
    if (!authorName?.trim() || !authorEmail?.trim() || !text?.trim()) {
      return res.status(400).json({ error: 'Заполните имя, email и текст комментария.' });
    }
    const created = await createComment(req.params.slug, req.body);
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

router.post('/comments/:id/like', async (req, res, next) => {
  try {
    const { userEmail } = req.body || {};
    if (!userEmail?.trim()) {
      return res.status(400).json({ error: 'Требуется авторизация для оценки комментария.' });
    }
    const updated = await toggleCommentLike(req.params.id, userEmail);
    if (!updated) {
      return res.status(404).json({ error: 'Комментарий не найден.' });
    }
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

router.post('/comments/:id/replies', async (req, res, next) => {
  try {
    const { authorName, authorEmail, text } = req.body || {};
    if (!authorName?.trim() || !authorEmail?.trim() || !text?.trim()) {
      return res.status(400).json({ error: 'Заполните текст ответа и данные профиля.' });
    }
    const updated = await addCommentReply(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Комментарий не найден.' });
    }
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

export default router;
