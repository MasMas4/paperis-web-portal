import { useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_CONFIG } from '../config/appConfig';
import { useAppData } from '../context/AppDataContext';
import './PortalPages.css';

const IPAD_MODELS = [
  'iPad Pro 13" (M4)',
  'iPad Pro 11"',
  'iPad Air (M2)',
  'iPad mini',
  'iPad (10-го поколения)',
];

export function PreorderPage() {
  const { user, savePreorder } = useAppData();
  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    ipadModel: IPAD_MODELS[0],
    hasApplePencil: true,
    consent: false,
  });
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) {
      setError('Войдите или зарегистрируйтесь, чтобы оформить предзаказ.');
      return;
    }
    if (!form.fullName.trim() || !form.email.trim()) {
      setError('Укажите имя и email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Укажите корректный email.');
      return;
    }
    if (!form.consent) {
      setError('Необходимо согласие на обработку данных предзаказа.');
      return;
    }

    try {
      await savePreorder(form);
      setError('');
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Не удалось сохранить предзаказ.');
    }
  }

  if (user?.role === 'admin') {
    return (
      <section className="page-section">
        <div className="container">
          <div className="portal-card portal-narrow glass-panel" style={{ textAlign: 'center' }}>
            <span className="section-eyebrow">Режим администратора</span>
            <h1 className="section-title">Предзаказ не требуется</h1>
            <p className="section-subtitle" style={{ marginInline: 'auto', marginBottom: '24px' }}>
              Вы вошли как администратор. Оформлять предзаказ на себя не нужно — все заявки
              пользователей доступны в админ-панели.
            </p>
            <Link to="/admin" className="btn-capsule">
              <span>Перейти в админ-панель</span>
              <span className="btn-capsule__circle" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="portal-card portal-narrow glass-panel">
          <span className="section-eyebrow">Предзаказ · Без оплаты</span>
          <h1 className="section-title">Предзаказ {APP_CONFIG.name} для iPad</h1>
          <p className="section-subtitle">
            Оплата на сайте не требуется. Заявка сохранится в личном кабинете, где её можно
            изменить или отменить.
          </p>

          {saved && (
            <div className="portal-alert-ok">
              Заявка на предзаказ подтверждена! Вы можете изменить модель iPad или отменить заявку в{' '}
              <Link to="/account" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                личном кабинете
              </Link>
              .
            </div>
          )}

          {!user && (
            <div className="portal-alert-err">
              Войдите или зарегистрируйтесь, чтобы оформить предзаказ.{' '}
              <Link to="/auth" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                Перейти ко входу →
              </Link>
            </div>
          )}

          {error && <div className="portal-alert-err">{error}</div>}

          <form className="portal-form" onSubmit={handleSubmit} noValidate>
            <div className="portal-grid-2">
              <label className="portal-field">
                <span>Имя</span>
                <input
                  type="text"
                  placeholder="Ваше имя"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </label>

              <label className="portal-field">
                <span>Email</span>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
            </div>

            <label className="portal-field">
              <span>Модель iPad</span>
              <select
                value={form.ipadModel}
                onChange={(e) => setForm({ ...form, ipadModel: e.target.value })}
              >
                {IPAD_MODELS.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </label>

            <label className="portal-checkbox">
              <input
                type="checkbox"
                checked={form.hasApplePencil}
                onChange={(e) => setForm({ ...form, hasApplePencil: e.target.checked })}
              />
              <span>У меня есть Apple Pencil</span>
            </label>

            <label className="portal-checkbox">
              <input
                type="checkbox"
                checked={form.consent}
                onChange={(e) => setForm({ ...form, consent: e.target.checked })}
              />
              <span>Соглашаюсь на обработку данных для уведомления о релизе (без оплаты)</span>
            </label>

            <div>
              <button type="submit" className="btn-capsule">
                <span>Отправить предзаказ</span>
                <span className="btn-capsule__circle" aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
