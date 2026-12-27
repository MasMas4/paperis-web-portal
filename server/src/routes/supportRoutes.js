import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import {
  createTicket,
  listFaq,
  listTickets,
  replyToTicket,
  updateTicketStatus,
} from '../services/supportService.js';

const router = Router();

router.get('/faq', async (_req, res, next) => {
  try {
    const items = await listFaq();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.get('/tickets', async (_req, res, next) => {
  try {
    const items = await listTickets();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/tickets', async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return res.status(400).json({ error: 'Заполните все поля обращения.' });
    }
    const created = await createTicket(req.body);
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

router.patch('/tickets/:id/status', requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!['new', 'in_progress', 'answered'].includes(status)) {
      return res.status(400).json({ error: 'Недопустимый статус обращения.' });
    }
    const updated = await updateTicketStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ error: 'Обращение не найдено.' });
    }
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

router.patch('/tickets/:id/reply', requireAdmin, async (req, res, next) => {
  try {
    const { reply } = req.body || {};
    if (!reply?.trim()) {
      return res.status(400).json({ error: 'Введите текст ответа.' });
    }
    const updated = await replyToTicket(req.params.id, reply);
    if (!updated) {
      return res.status(404).json({ error: 'Обращение не найдено.' });
    }
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

export default router;
