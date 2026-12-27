import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../config/appConfig';
import { useAppData } from '../context/AppDataContext';
import './PortalPages.css';

export function AdminPage() {
  const {
    user,
    logout,
    news,
    addNews,
    updateNews,
    deleteNews,
    preorders,
    donations,
    tickets,
    updateTicketStatus,
    replyToTicket,
  } = useAppData();
  const navigate = useNavigate();

  const [tab, setTab] = useState('news');
  const [editingSlug, setEditingSlug] = useState(null);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState(null);
  const [newsFeedback, setNewsFeedback] = useState(null);
  const [ticketFeedback, setTicketFeedback] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [newsForm, setNewsForm] = useState({
    title: '',
    category: 'Разработка',
    versionTag: 'v0.8.1 Beta',
    summary: '',
    body: '',
  });

  const isAdmin = user && user.email.toLowerCase() === APP_CONFIG.adminEmail.toLowerCase();

  if (!isAdmin) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="portal-card portal-narrow glass-panel" style={{ textAlign: 'center' }}>
            <span className="section-eyebrow">Доступ ограничен</span>
            <h1 className="section-title">Только для администратора</h1>
            <p className="section-subtitle" style={{ marginInline: 'auto', marginBottom: '24px' }}>
              Этот раздел доступен только администратору. Войдите под учётной записью с правами
              администратора.
            </p>
            <Link to="/auth" className="btn-capsule">
              <span>Войти как администратор</span>
              <span className="btn-capsule__circle" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const totalDonated = donations.reduce((acc, item) => acc + Number(item.amount || 0), 0);

  async function handleSaveNews(e) {
    e.preventDefault();
    setNewsFeedback(null);
    if (!newsForm.title.trim() || !newsForm.summary.trim()) {
      setNewsFeedback({ type: 'err', text: 'Укажите заголовок и краткое описание новости.' });
      return;
    }
    try {
      if (editingSlug) {
        await updateNews(editingSlug, newsForm);
        setEditingSlug(null);
        setNewsFeedback({ type: 'ok', text: 'Изменения новости сохранены.' });
      } else {
        await addNews(newsForm);
        setNewsFeedback({ type: 'ok', text: 'Новость успешно опубликована!' });
      }
      setNewsForm({ title: '', category: 'Разработка', versionTag: 'v0.8.1 Beta', summary: '', body: '' });
    } catch (err) {
      setNewsFeedback({ type: 'err', text: err.message || 'Не удалось сохранить новость.' });
    }
  }

  async function handleConfirmDeleteNews(slug) {
    try {
      await deleteNews(slug);
      setConfirmDeleteSlug(null);
      if (editingSlug === slug) {
        setEditingSlug(null);
        setNewsForm({ title: '', category: 'Разработка', versionTag: 'v0.8.1 Beta', summary: '', body: '' });
      }
      setNewsFeedback({ type: 'ok', text: 'Новость удалена.' });
    } catch (err) {
      setNewsFeedback({ type: 'err', text: err.message || 'Не удалось удалить новость.' });
    }
  }

  function startEdit(item) {
    setEditingSlug(item.slug);
    setNewsForm({
      title: item.title,
      category: item.category,
      versionTag: item.versionTag || '',
      summary: item.summary,
      body: (item.content || []).join('\n\n'),
    });
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="portal-card glass-panel">
          <div className="portal-header">
            <div>
              <span className="section-eyebrow">Панель администратора</span>
              <h1 className="section-title">Управление {APP_CONFIG.name}</h1>
              <p className="section-subtitle">
                {user.name} · {user.email}
              </p>
            </div>
            <button
              type="button"
              className="btn-pill-outline"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              Выйти
            </button>
          </div>

          <div className="portal-stats-row">
            <div className="portal-stat-box">
              <small>Предзаказов</small>
              <strong>{preorders.length}</strong>
            </div>
            <div className="portal-stat-box">
              <small>Финансовая поддержка</small>
              <strong>{totalDonated} ₽</strong>
            </div>
            <div className="portal-stat-box">
              <small>Вопросов в поддержку</small>
              <strong>{tickets.length}</strong>
            </div>
          </div>

          <div className="portal-tabs">
            <button
              type="button"
              className={`portal-tab ${tab === 'news' ? 'is-active' : ''}`}
              onClick={() => setTab('news')}
            >
              Новости (CRUD)
            </button>
            <button
              type="button"
              className={`portal-tab ${tab === 'preorders' ? 'is-active' : ''}`}
              onClick={() => setTab('preorders')}
            >
              Предзаказы ({preorders.length})
            </button>
            <button
              type="button"
              className={`portal-tab ${tab === 'donations' ? 'is-active' : ''}`}
              onClick={() => setTab('donations')}
            >
              Финансовая история ({donations.length})
            </button>
            <button
              type="button"
              className={`portal-tab ${tab === 'tickets' ? 'is-active' : ''}`}
              onClick={() => setTab('tickets')}
            >
              Обращения ({tickets.length})
            </button>
          </div>

          {/* 1. CRUD новостей */}
          {tab === 'news' && (
            <div className="portal-section-grid">
              <form className="portal-item portal-form" onSubmit={handleSaveNews} noValidate>
                <h2 style={{ margin: 0, fontSize: '20px' }}>
                  {editingSlug ? 'Редактировать новость' : 'Добавить новость'}
                </h2>
                {newsFeedback && (
                  <div
                    className={newsFeedback.type === 'ok' ? 'portal-alert-ok' : 'portal-alert-err'}
                    style={{ marginTop: 0 }}
                  >
                    {newsFeedback.text}
                  </div>
                )}
                <label className="portal-field">
                  <span>Заголовок</span>
                  <input
                    type="text"
                    value={newsForm.title}
                    onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                    required
                  />
                </label>
                <div className="portal-grid-2">
                  <label className="portal-field">
                    <span>Категория</span>
                    <select
                      value={newsForm.category}
                      onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })}
                    >
                      <option value="Релиз">Релиз</option>
                      <option value="Разработка">Разработка</option>
                      <option value="Обновление">Обновление</option>
                    </select>
                  </label>
                  <label className="portal-field">
                    <span>Версия</span>
                    <input
                      type="text"
                      value={newsForm.versionTag}
                      onChange={(e) => setNewsForm({ ...newsForm, versionTag: e.target.value })}
                    />
                  </label>
                </div>
                <label className="portal-field">
                  <span>Краткое описание</span>
                  <input
                    type="text"
                    value={newsForm.summary}
                    onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
                    required
                  />
                </label>
                <label className="portal-field">
                  <span>Полный текст</span>
                  <textarea
                    rows="4"
                    value={newsForm.body}
                    onChange={(e) => setNewsForm({ ...newsForm, body: e.target.value })}
                  />
                </label>
                <div className="portal-actions-row">
                  <button type="submit" className="btn-capsule">
                    <span>{editingSlug ? 'Сохранить изменения' : 'Опубликовать'}</span>
                    <span className="btn-capsule__circle" aria-hidden="true">→</span>
                  </button>
                  {editingSlug && (
                    <button
                      type="button"
                      className="btn-pill-outline"
                      onClick={() => {
                        setEditingSlug(null);
                        setNewsForm({
                          title: '',
                          category: 'Разработка',
                          versionTag: 'v0.8.1 Beta',
                          summary: '',
                          body: '',
                        });
                      }}
                    >
                      Отмена
                    </button>
                  )}
                </div>
              </form>

              <div className="portal-list" style={{ marginTop: 0 }}>
                {news.map((item) => (
                  <div key={item.slug} className="portal-item">
                    <div className="portal-item__top">
                      <strong>{item.title}</strong>
                      <span className="demo-pill">{item.category}</span>
                    </div>
                    <p>{item.summary}</p>
                    <div className="portal-actions-row">
                      <button
                        type="button"
                        className="btn-pill-outline"
                        onClick={() => {
                          setConfirmDeleteSlug(null);
                          setNewsFeedback(null);
                          startEdit(item);
                        }}
                      >
                        Редактировать
                      </button>
                      {confirmDeleteSlug === item.slug ? (
                        <>
                          <span style={{ fontSize: '13px', color: 'var(--danger)', fontWeight: 600 }}>
                            Удалить?
                          </span>
                          <button
                            type="button"
                            className="btn-pill-outline"
                            style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                            onClick={() => handleConfirmDeleteNews(item.slug)}
                          >
                            Да, удалить
                          </button>
                          <button
                            type="button"
                            className="btn-pill-outline"
                            onClick={() => setConfirmDeleteSlug(null)}
                          >
                            Отмена
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn-pill-outline"
                          onClick={() => setConfirmDeleteSlug(item.slug)}
                        >
                          Удалить
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Предзаказы */}
          {tab === 'preorders' && (
            <div className="portal-list">
              {preorders.map((po) => (
                <div key={po.id} className="portal-item">
                  <div className="portal-item__top">
                    <strong>
                      {po.fullName} ({po.email})
                    </strong>
                    <span className="demo-pill">
                      {po.status === 'active' ? 'Активен' : 'Отменён'}
                    </span>
                  </div>
                  <p>
                    Устройство: {po.ipadModel} · Apple Pencil: {po.hasApplePencil ? 'Да' : 'Нет'} ·
                    Дата: {po.createdAt}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* 3. Финансовая история */}
          {tab === 'donations' && (
            <div className="portal-list">
              {donations.map((d) => (
                <div key={d.id} className="portal-item">
                  <div className="portal-item__top">
                    <strong>
                      {d.name} ({d.email})
                    </strong>
                    <span className="demo-pill">+{d.amount} ₽ · {d.createdAt}</span>
                  </div>
                  <p>{d.comment}</p>
                  {d.paymentMethod && (
                    <p style={{ fontSize: '12px', opacity: 0.78 }}>
                      Способ: {d.paymentMethod}
                      {d.receiptId ? ` · Чек ${d.receiptId}` : ''}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 4. Обращения */}
          {tab === 'tickets' && (
            <div className="portal-list">
              {ticketFeedback && (
                <div className="portal-alert-ok" style={{ marginTop: 0 }}>
                  {ticketFeedback}
                </div>
              )}
              {tickets.map((t) => (
                <div key={t.id} className="portal-item">
                  <div className="portal-item__top">
                    <strong>
                      {t.subject} — {t.name} ({t.email})
                    </strong>
                    <select
                      aria-label="Статус обращения"
                      value={t.status}
                      onChange={(e) => updateTicketStatus(t.id, e.target.value)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '10px',
                        background: 'rgba(18,18,24,0.9)',
                        border: '1px solid var(--border-glass)',
                      }}
                    >
                      <option value="new">Новое</option>
                      <option value="in_progress">В работе</option>
                      <option value="answered">Отвечено</option>
                    </select>
                  </div>
                  <p>{t.message}</p>
                  {t.adminReply && (
                    <div className="ticket-reply-box">
                      <span className="ticket-reply-box__label">Ваш ответ</span>
                      <p>{t.adminReply}</p>
                    </div>
                  )}
                  <form
                    className="ticket-reply-form"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const draft = replyDrafts[t.id] ?? '';
                      if (!draft.trim()) return;
                      await replyToTicket(t.id, draft);
                      setReplyDrafts((prev) => ({ ...prev, [t.id]: '' }));
                      setTicketFeedback('Ответ отправлен пользователю!');
                    }}
                  >
                    <input
                      type="text"
                      placeholder={t.adminReply ? 'Обновить ответ пользователю...' : 'Написать ответ пользователю...'}
                      value={replyDrafts[t.id] ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                      }
                    />
                    <button type="submit" className="btn-pill-outline">
                      {t.adminReply ? 'Обновить ответ' : 'Ответить'}
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
