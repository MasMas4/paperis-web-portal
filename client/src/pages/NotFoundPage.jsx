import { Link } from 'react-router-dom';
import { APP_CONFIG } from '../config/appConfig';
import './NotFoundPage.css';

export function NotFoundPage() {
  return (
    <section className="notfound-section">
      <div className="container">
        <div className="notfound-center-wrap">
          <div className="notfound-card glass-panel">
            <div className="notfound-visual">
              <div className="notfound-halo" aria-hidden="true" />
              <div className="notfound-sheet" aria-hidden="true">
                <div className="notfound-sheet__corner" />
                <div className="notfound-sheet__code">404</div>
                <div className="notfound-sheet__hand">
                  Лист затерялся между папками…
                </div>
                <svg className="notfound-squiggle" viewBox="0 0 260 28" fill="none">
                  <path
                    className="notfound-squiggle__path"
                    d="M6 18C38 4 68 24 104 12C138 2 170 25 206 11C226 4 242 12 254 8"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <span className="section-eyebrow">Ошибка 404 · Страница не найдена</span>
            <h1>Пустой лист в блокноте {APP_CONFIG.name}</h1>
            <p>
              Такого адреса нет на сайте. Вернитесь на главную или откройте симулятор iPad.
            </p>

            <div className="notfound-actions">
              <Link to="/" className="btn-capsule">
                <span>На главную</span>
                <span className="btn-capsule__circle" aria-hidden="true">→</span>
              </Link>
              <Link to="/features" className="btn-pill-outline">
                Возможности
              </Link>
              <Link to="/news" className="btn-pill-outline">
                Новости
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
