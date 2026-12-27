import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import './PortalPages.css';

const TICKET_STATUS_LABELS = {
  new: 'Новый',
  in_progress: 'В работе',
  answered: 'Отвечено',
};

const IPAD_MODELS = [
  'iPad Pro 13" (M4)',
  'iPad Pro 11"',
  'iPad Air (M2)',
  'iPad mini',
  'iPad (10-го поколения)',
];

export function AccountPage() {
  const { user, logout, preorders, updatePreorder, donations, tickets, addTicket } = useAppData();
  const navigate = useNavigate();

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [ticketSaved, setTicketSaved] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [preorderNotice, setPreorderNotice] = useState('');

  if (!user) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="portal-card portal-narrow glass-panel" style={{ textAlign: 'center' }}>
            <span className="section-eyebrow">Личный кабинет</span>
            <h1 className="section-title">Войдите в аккаунт</h1>
            <p className="section-subtitle" style={{ marginInline: 'auto', marginBottom: '24px' }}>
              Чтобы увидеть свой предзаказ, задать вопрос или посмотреть историю поддержки,
              авторизуйтесь.
            </p>
            <Link to="/auth" className="btn-capsule">
              <span>Перейти ко входу</span>
              <span className="btn-capsule__circle" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const myPreorders = preorders.filter((p) => p.email.toLowerCase() === user.email);
  const myTickets = tickets.filter((t) => t.email.toLowerCase() === user.email);
  const myDonations = donations.filter((d) => d.email.toLowerCase() === user.email);

  async function handleQuickQuestion(e) {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    await addTicket({ name: user.name, email: user.email, subject, message });
    setSubject('');
    setMessage('');
    setTicketSaved(true);
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="portal-card glass-panel">
          <div className="portal-header">
            <div>
              <span className="section-eyebrow">Личный кабинет</span>
              <h1 className="section-title">{user.name}</h1>
              <p className="section-subtitle">
                {user.email} · Роль: Пользователь
              </p>
            </div>
            <div className="portal-actions-row">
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
          </div>

          <div className="portal-section-grid">
            {/* Мой предзаказ */}
            <div className="portal-item">
              <div className="portal-item__top">
                <h2 style={{ margin: 0, fontSize: '20px' }}>Мой предзаказ</h2>
                <Link to="/preorder" className="demo-pill">
                  Оформить / обновить
                </Link>
              </div>
              {preorderNotice && (
                <div className="portal-alert-ok" style={{ marginTop: 0 }}>
                  {preorderNotice}
                </div>
              )}
              {myPreorders.length === 0 ? (
                <p>У вас пока нет предзаказа. Вы можете оформить его без оплаты за минуту.</p>
              ) : (
                myPreorders.map((po) => (
                  <div key={po.id} className="portal-item">
                    <div className="portal-item__top">
                      <strong>{po.ipadModel}</strong>
                      <span className="demo-pill">
                        {po.status === 'active' ? 'Активен' : 'Отменён'}
                      </span>
                    </div>
                    <p>
                      Apple Pencil: {po.hasApplePencil ? 'Да' : 'Нет'} · Дата: {po.createdAt}
                    </p>
                    {po.status === 'active' && (
                      <div className="portal-actions-row">
                        <select
                          aria-label="Изменить модель iPad"
                          value={po.ipadModel}
                          onChange={async (e) => {
                            await updatePreorder(po.id, { ipadModel: e.target.value });
                            setPreorderNotice('Модель iPad успешно обновлена!');
                          }}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '10px',
                            background: 'rgba(18,18,24,0.9)',
                            border: '1px solid var(--border-glass)',
                          }}
                        >
                          {IPAD_MODELS.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                        {confirmCancelId === po.id ? (
                          <>
                            <span style={{ fontSize: '13px', color: 'var(--danger)', fontWeight: 600 }}>
                              Отменить предзаказ?
                            </span>
                            <button
                              type="button"
                              className="btn-pill-outline"
                              style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                              onClick={async () => {
                                await updatePreorder(po.id, { status: 'cancelled' });
                                setConfirmCancelId(null);
                                setPreorderNotice('Предзаказ отменён.');
                              }}
                            >
                              Да, отменить
                            </button>
                            <button
                              type="button"
                              className="btn-pill-outline"
                              onClick={() => setConfirmCancelId(null)}
                            >
                              Оставить
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="btn-pill-outline"
                            onClick={() => setConfirmCancelId(po.id)}
                          >
                            Отменить предзаказ
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Мои финансовые вклады */}
            <div className="portal-item">
              <div className="portal-item__top">
                <h2 style={{ margin: 0, fontSize: '20px' }}>Мои вклады (донат)</h2>
                <Link to="/donate" className="demo-pill">
                  Поддержать проект
                </Link>
              </div>
              {myDonations.length === 0 ? (
                <p>Вы ещё не поддерживали проект.</p>
              ) : (
                myDonations.map((d) => (
                  <div key={d.id} className="portal-item">
                    <div className="portal-item__top">
                      <strong>{d.amount} ₽</strong>
                      <span className="demo-pill">{d.createdAt}</span>
                    </div>
                    <p>{d.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Быстрый вопрос и история обращений */}
          <div className="portal-section-grid">
            <div className="portal-item">
              <h2 style={{ margin: 0, fontSize: '20px' }}>Задать вопрос из кабинета</h2>
              {ticketSaved && (
                <div className="portal-alert-ok">Вопрос отправлен в поддержку!</div>
              )}
              <form className="portal-form" onSubmit={handleQuickQuestion}>
                <label className="portal-field">
                  <span>Тема</span>
                  <input
                    type="text"
                    placeholder="Например, экспорт в PDF"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </label>
                <label className="portal-field">
                  <span>Вопрос</span>
                  <textarea
                    rows="3"
                    placeholder="Напишите ваш вопрос..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </label>
                <div>
                  <button type="submit" className="btn-capsule">
                    <span>Отправить вопрос</span>
                    <span className="btn-capsule__circle" aria-hidden="true">→</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="portal-item">
              <h2 style={{ margin: 0, fontSize: '20px' }}>Мои вопросы ({myTickets.length})</h2>
              {myTickets.length === 0 ? (
                <p>Обращений пока нет.</p>
              ) : (
                <div className="portal-list">
                  {myTickets.map((t) => (
                    <div key={t.id} className="portal-item">
                      <div className="portal-item__top">
                        <strong>{t.subject}</strong>
                        <span className="demo-pill">
                          {TICKET_STATUS_LABELS[t.status] || t.status}
                        </span>
                      </div>
                      <p>{t.message}</p>
                      {t.adminReply && (
                        <div className="ticket-reply-box">
                          <span className="ticket-reply-box__label">Ответ команды Paperis</span>
                          <p>{t.adminReply}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
