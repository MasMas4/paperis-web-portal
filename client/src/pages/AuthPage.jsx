import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { APP_CONFIG } from '../config/appConfig';
import { useAppData } from '../context/AppDataContext';
import './PortalPages.css';

export function AuthPage() {
  const { login, register } = useAppData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'register' || paramMode === 'login') {
      setMode(paramMode);
      setError('');
      setInfo('');
    }
  }, [searchParams]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !password.trim() || (mode === 'register' && !name.trim())) {
      setError('Заполните все обязательные поля.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Введите корректный email.');
      return;
    }
    if (password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов.');
      return;
    }

    setSubmitting(true);
    try {
      const result =
        mode === 'register'
          ? await register(email, name, password)
          : await login(email, name, password);

      if (result.needsEmailConfirm) {
        setInfo('Аккаунт создан! Проверьте почту и перейдите по ссылке подтверждения, затем войдите.');
        return;
      }

      if (result.user) {
        navigate(result.user.role === 'admin' ? '/admin' : '/account');
      }
    } catch (err) {
      setError(err.message || 'Не удалось выполнить вход.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="portal-card portal-narrow glass-panel">
          <span className="section-eyebrow">Личный доступ</span>
          <h1 className="section-title">
            {mode === 'login' ? `Вход в ${APP_CONFIG.name}` : `Регистрация в ${APP_CONFIG.name}`}
          </h1>
          <p className="section-subtitle">
            Войдите или создайте аккаунт, чтобы управлять предзаказом, участвовать в обсуждениях и
            отслеживать свои обращения.
          </p>

          <div className="portal-tabs">
            <button
              type="button"
              className={`portal-tab ${mode === 'login' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Вход
            </button>
            <button
              type="button"
              className={`portal-tab ${mode === 'register' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Регистрация
            </button>
          </div>

          {error && <div className="portal-alert-err">{error}</div>}
          {info && <div className="portal-alert-ok">{info}</div>}

          <form className="portal-form" onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <label className="portal-field">
                <span>Имя</span>
                <input
                  type="text"
                  placeholder="Например, Анна"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            )}

            <label className="portal-field">
              <span>Email</span>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="portal-field">
              <span>Пароль</span>
              <input
                type="password"
                placeholder="Минимум 6 символов"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            <div>
              <button type="submit" className="btn-capsule" disabled={submitting}>
                <span>
                  {submitting
                    ? 'Подождите...'
                    : mode === 'login'
                      ? 'Войти'
                      : 'Создать аккаунт'}
                </span>
                <span className="btn-capsule__circle" aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
