import { query } from '../db/postgres.js';

function formatToday() {
  return new Date().toLocaleDateString('ru-RU');
}

function mapFaqRow(row) {
  return {
    id: String(row.id),
    q: row.question,
    a: row.answer,
  };
}

function mapTicketRow(row) {
  return {
    id: String(row.id),
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    status: row.status,
    adminReply: row.admin_reply || '',
    createdAt: row.created_date,
  };
}

export async function listFaq() {
  const { rows } = await query('SELECT * FROM faq ORDER BY sort_order ASC, id ASC');
  return rows.map(mapFaqRow);
}

export async function listTickets() {
  const { rows } = await query('SELECT * FROM support_tickets ORDER BY id DESC');
  return rows.map(mapTicketRow);
}

export async function createTicket({ name, email, subject, message }) {
  const { rows } = await query(
    `INSERT INTO support_tickets (name, email, subject, message, status, created_date)
     VALUES ($1, $2, $3, $4, 'new', $5)
     RETURNING *`,
    [
      String(name || '').trim(),
      String(email || '').trim().toLowerCase(),
      String(subject || '').trim(),
      String(message || '').trim(),
      formatToday(),
    ]
  );
  return mapTicketRow(rows[0]);
}

export async function updateTicketStatus(id, status) {
  const { rows } = await query(
    `UPDATE support_tickets
     SET status = $1
     WHERE id = $2
     RETURNING *`,
    [String(status || 'new').trim(), Number(id)]
  );
  return rows[0] ? mapTicketRow(rows[0]) : null;
}

export async function replyToTicket(id, reply) {
  const { rows } = await query(
    `UPDATE support_tickets
     SET admin_reply = $1,
         status = 'answered'
     WHERE id = $2
     RETURNING *`,
    [String(reply || '').trim(), Number(id)]
  );
  return rows[0] ? mapTicketRow(rows[0]) : null;
}
