const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, { method = 'GET', body, userEmail } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (userEmail) {
    headers['x-user-email'] = userEmail;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore invalid json
    }
    throw new Error(message);
  }

  return res.json();
}

export const localApi = {
  // Новости (CRUD)
  fetchNews: () => request('/news'),
  createNews: (payload, userEmail) =>
    request('/news', { method: 'POST', body: payload, userEmail }),
  updateNews: (slug, payload, userEmail) =>
    request(`/news/${encodeURIComponent(slug)}`, { method: 'PUT', body: payload, userEmail }),
  deleteNews: (slug, userEmail) =>
    request(`/news/${encodeURIComponent(slug)}`, { method: 'DELETE', userEmail }),

  // Комментарии
  fetchComments: () => request('/comments'),
  createComment: (slug, payload) =>
    request(`/news/${encodeURIComponent(slug)}/comments`, { method: 'POST', body: payload }),
  toggleCommentLike: (commentId, userEmail) =>
    request(`/comments/${encodeURIComponent(commentId)}/like`, {
      method: 'POST',
      body: { userEmail },
    }),
  addCommentReply: (commentId, payload) =>
    request(`/comments/${encodeURIComponent(commentId)}/replies`, {
      method: 'POST',
      body: payload,
    }),

  // FAQ и обращения в поддержку
  fetchFaq: () => request('/faq'),
  fetchTickets: () => request('/tickets'),
  createTicket: (payload) => request('/tickets', { method: 'POST', body: payload }),
  updateTicketStatus: (id, status, userEmail) =>
    request(`/tickets/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
      userEmail,
    }),
  replyTicket: (id, reply, userEmail) =>
    request(`/tickets/${encodeURIComponent(id)}/reply`, {
      method: 'PATCH',
      body: { reply },
      userEmail,
    }),
};
