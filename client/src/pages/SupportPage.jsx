import { useState } from 'react';
import { APP_CONFIG } from '../config/appConfig';
import { useAppData } from '../context/AppDataContext';
import './SupportPage.css';

const FAQ_ITEMS = [
  {
    q: `Нужен ли интернет для работы ${APP_CONFIG.name}?`,
    a: 'Нет. Распознавание рукописного текста, чтение сканов, автоматические папки и поиск по смыслу выполняются полностью на iPad без выхода в сеть.',
  },
  {
    q: 'Какие форматы страниц и шаблонов поддерживаются?',
    a: 'Можно создавать бесконечные страницы без границ или классические листы A4. Доступны клетка, линейка, точка, чистый лист и загрузка собственных шаблонов.',
  },
  {
    q: 'Можно ли перенести заметки на компьютер или телефон?',
    a: 'Да. Любую заметку или папку можно скачать в формате PDF на другое устройство, а также загрузить свои документы и сканы прямо в приложение на iPad.',
  },
  {
    q: 'Как защищены мои записи?',
    a: 'Все заметки остаются только в памяти вашего iPad. Вход в приложение и отдельные папки можно закрыть с помощью Face ID или Touch ID.',
  },
  {
    q: 'Нужно ли оплачивать предзаказ?',
    a: 'Нет, предзаказ полностью бесплатный и не требует ввода карты. Вы просто указываете модель iPad и наличие Apple Pencil.',
  },
  {
    q: 'Где посмотреть статус моего предзаказа или вопроса?',
    a: 'Войдите в личный кабинет — там видны ваш предзаказ, заданные вопросы в поддержку и история вкладов.',
  },
];

export function SupportPage() {
  const { user, faq, addTicket } = useAppData();
  const faqItems = faq?.length ? faq : FAQ_ITEMS;
  const [openIndex, setOpenIndex] = useState(0);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    subject: '',
    message: '',
  });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setError('Пожалуйста, заполните все поля формы.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Укажите корректный email для ответа.');
      return;
    }

    await addTicket(form);
    setError('');
    setSubmitted(true);
    setForm((prev) => ({ ...prev, subject: '', message: '' }));
  }

  return (
    <div className="support-page">
      <section className="page-section">
        <div className="container">
          <div className="support-header glass-panel">
            <span className="section-eyebrow">FAQ и помощь</span>
            <h1 className="section-title">Частые вопросы о {APP_CONFIG.name}</h1>
            <p className="section-subtitle">
              Ответы про бесконечные страницы, формат A4, экспорт в PDF, защиту Face ID и
              предзаказ.
            </p>
          </div>

          <div className="faq-list">
            {faqItems.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className={`faq-item glass-panel ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-question"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="faq-icon" aria-hidden="true">
                      +
                    </span>
                  </button>
                  <div className="faq-answer-wrap">
                    <div className="faq-answer">{item.a}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="ticket-card glass-panel">
            <div className="ticket-card__head">
              <span className="demo-pill">Обратная связь</span>
              <h2>Задать свой вопрос</h2>
              <p>Ваш вопрос сразу появится в личном кабинете и в панели администратора.</p>
            </div>

            {submitted && (
              <div className="ticket-success">
                Обращение отправлено! Ответ команды появится в вашем личном кабинете.
              </div>
            )}

            {error && <div className="ticket-error">{error}</div>}

            <form className="ticket-form" onSubmit={handleSubmit} noValidate>
              <div className="ticket-row">
                <label className="field">
                  <span>Имя</span>
                  <input
                    type="text"
                    placeholder="Например, Алексей"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>

                <label className="field">
                  <span>Email для ответа</span>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </label>
              </div>

              <label className="field">
                <span>Тема вопроса</span>
                <input
                  type="text"
                  placeholder="Например, совместимость с iPad Air"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </label>

              <label className="field">
                <span>Сообщение</span>
                <textarea
                  rows="4"
                  placeholder="Опишите ваш вопрос..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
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
        </div>
      </section>
    </div>
  );
}
