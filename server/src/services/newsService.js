import { query } from '../db/postgres.js';

function formatToday() {
  return new Date().toLocaleDateString('ru-RU');
}

function mapNewsRow(row) {
  return {
    slug: row.slug,
    category: row.category,
    versionTag: row.version_tag,
    date: row.published_date,
    isDemo: row.is_demo,
    title: row.title,
    summary: row.summary,
    content: Array.isArray(row.content) ? row.content : [],
  };
}

function mapCommentRow(row) {
  return {
    id: String(row.id),
    slug: row.news_slug,
    authorName: row.author_name,
    authorEmail: row.author_email,
    text: row.text,
    createdAt: row.created_date,
    likes: row.likes,
    likedBy: Array.isArray(row.liked_by) ? row.liked_by : [],
    replies: Array.isArray(row.replies) ? row.replies : [],
  };
}

function normalizeParagraphs(body, fallbackSummary) {
  if (Array.isArray(body)) {
    const clean = body.map((s) => String(s).trim()).filter(Boolean);
    return clean.length ? clean : [fallbackSummary];
  }
  const paragraphs = String(body || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  return paragraphs.length ? paragraphs : [fallbackSummary];
}

export async function listNews() {
  const { rows } = await query('SELECT * FROM news ORDER BY created_at DESC');
  return rows.map(mapNewsRow);
}

export async function getNewsBySlug(slug) {
  const { rows } = await query('SELECT * FROM news WHERE slug = $1 LIMIT 1', [slug]);
  return rows[0] ? mapNewsRow(rows[0]) : null;
}

export async function createNews({ title, category, versionTag, summary, body }) {
  const cleanTitle = String(title || '').trim();
  const cleanSummary = String(summary || '').trim();
  const cleanCategory = String(category || 'Разработка').trim();
  const cleanVersion = String(versionTag || 'v0.8 Beta').trim();
  const slugBase = cleanTitle
    .toLowerCase()
    .replace(/[^a-zа-я0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  const slug = `${slugBase || 'news'}-${Date.now().toString().slice(-4)}`;
  const content = normalizeParagraphs(body, cleanSummary);
  const publishedDate = formatToday();

  const { rows } = await query(
    `INSERT INTO news (slug, category, version_tag, published_date, is_demo, title, summary, content)
     VALUES ($1, $2, $3, $4, TRUE, $5, $6, $7::jsonb)
     RETURNING *`,
    [slug, cleanCategory, cleanVersion, publishedDate, cleanTitle, cleanSummary, JSON.stringify(content)]
  );
  return mapNewsRow(rows[0]);
}

export async function updateNews(slug, { title, category, versionTag, summary, body }) {
  const existing = await getNewsBySlug(slug);
  if (!existing) return null;

  const cleanTitle = title !== undefined ? String(title).trim() : existing.title;
  const cleanSummary = summary !== undefined ? String(summary).trim() : existing.summary;
  const cleanCategory = category !== undefined ? String(category).trim() : existing.category;
  const cleanVersion = versionTag !== undefined ? String(versionTag).trim() : existing.versionTag;
  const content =
    body !== undefined ? normalizeParagraphs(body, cleanSummary) : existing.content;

  const { rows } = await query(
    `UPDATE news
     SET title = $1,
         category = $2,
         version_tag = $3,
         summary = $4,
         content = $5::jsonb,
         updated_at = NOW()
     WHERE slug = $6
     RETURNING *`,
    [cleanTitle, cleanCategory, cleanVersion, cleanSummary, JSON.stringify(content), slug]
  );
  return rows[0] ? mapNewsRow(rows[0]) : null;
}

export async function deleteNews(slug) {
  const { rowCount } = await query('DELETE FROM news WHERE slug = $1', [slug]);
  return rowCount > 0;
}

export async function listComments(slug = null) {
  if (slug) {
    const { rows } = await query(
      'SELECT * FROM news_comments WHERE news_slug = $1 ORDER BY id DESC',
      [slug]
    );
    return rows.map(mapCommentRow);
  }
  const { rows } = await query('SELECT * FROM news_comments ORDER BY id DESC');
  return rows.map(mapCommentRow);
}

export async function createComment(slug, { authorName, authorEmail, text }) {
  const { rows } = await query(
    `INSERT INTO news_comments (news_slug, author_name, author_email, text, created_date, likes, liked_by, replies)
     VALUES ($1, $2, $3, $4, $5, 0, '[]'::jsonb, '[]'::jsonb)
     RETURNING *`,
    [
      slug,
      String(authorName || '').trim(),
      String(authorEmail || '').trim().toLowerCase(),
      String(text || '').trim(),
      formatToday(),
    ]
  );
  return mapCommentRow(rows[0]);
}

export async function toggleCommentLike(commentId, userEmail) {
  const cleanEmail = String(userEmail || '').trim().toLowerCase();
  const { rows } = await query('SELECT * FROM news_comments WHERE id = $1 LIMIT 1', [
    Number(commentId),
  ]);
  const existing = rows[0];
  if (!existing) return null;

  const likedBy = Array.isArray(existing.liked_by) ? existing.liked_by : [];
  const hasLiked = likedBy.includes(cleanEmail);
  const nextLikedBy = hasLiked
    ? likedBy.filter((email) => email !== cleanEmail)
    : [...likedBy, cleanEmail];
  const nextLikes = Math.max(0, Number(existing.likes || 0) + (hasLiked ? -1 : 1));

  const updated = await query(
    `UPDATE news_comments
     SET likes = $1, liked_by = $2::jsonb
     WHERE id = $3
     RETURNING *`,
    [nextLikes, JSON.stringify(nextLikedBy), Number(commentId)]
  );
  return mapCommentRow(updated.rows[0]);
}

export async function addCommentReply(commentId, { authorName, authorEmail, text }) {
  const { rows } = await query('SELECT * FROM news_comments WHERE id = $1 LIMIT 1', [
    Number(commentId),
  ]);
  const existing = rows[0];
  if (!existing) return null;

  const replies = Array.isArray(existing.replies) ? existing.replies : [];
  const newReply = {
    id: `rp-${Date.now()}`,
    authorName: String(authorName || '').trim(),
    authorEmail: String(authorEmail || '').trim().toLowerCase(),
    text: String(text || '').trim(),
    createdAt: formatToday(),
  };

  const updated = await query(
    `UPDATE news_comments
     SET replies = $1::jsonb
     WHERE id = $2
     RETURNING *`,
    [JSON.stringify([...replies, newReply]), Number(commentId)]
  );
  return mapCommentRow(updated.rows[0]);
}
