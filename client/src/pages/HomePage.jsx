import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_CONFIG } from '../config/appConfig';
import { IpadMockup } from '../components/IpadMockup';
import { useAppData } from '../context/AppDataContext';
import './HomePage.css';

const PREVIEW_FOLDERS = [
  {
    id: 'inbox',
    title: 'Входящие',
    count: '5',
    preview: 'Наброски пером, фото доски и сканы.',
  },
  {
    id: 'study',
    title: 'Учёба',
    count: '12',
    preview: 'Конспекты с поиском по смыслу.',
  },
  {
    id: 'ideas',
    title: 'Идеи',
    count: '4',
    preview: 'Схемы на бесконечных листах.',
  },
  {
    id: 'projects',
    title: 'Проекты',
    count: '8',
    preview: 'Страницы A4 и экспорт в PDF.',
  },
];

const ADVANTAGES = [
  {
    title: 'Бесконечные листы, формат A4 и свои шаблоны',
    text: 'Выбирайте бесконечный холст для схем или классический A4 для печати. Доступны точка, клетка, линейка, чистый лист и загрузка своих шаблонов.',
    tone: 'dark',
  },
  {
    title: 'Экспорт в PDF и перенос на любое устройство',
    text: 'Скачивайте готовые конспекты в PDF на компьютер или телефон, а также загружайте нужные файлы и сканы на планшет для пометок пером.',
    tone: 'glass',
  },
  {
    title: 'Автоматические папки и ответы по заметкам',
    text: 'Заметки попадают во «Входящие», а приложение само раскладывает их по папкам и находит ответы по всему, что вы записали.',
    tone: 'glass',
  },
  {
    title: 'Всё локально + защита Face ID / Touch ID',
    text: 'Никакого обязательного облака: заметки, распознавание почерка и биометрическая защита работают прямо внутри вашего iPad.',
    tone: 'glass',
  },
];

export function HomePage() {
  const [activeFolder, setActiveFolder] = useState(null);
  const heroRef = useRef(null);
  const { news } = useAppData();
  const latestNews = news.slice(0, 3);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    let frame = 0;
    function handleScroll() {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        if (heroRef.current) {
          const ratio = Math.min(1, window.scrollY / 520);
          heroRef.current.style.setProperty('--hero-scroll', ratio.toFixed(4));
        }
        frame = 0;
      });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="home-page">
      {/* 1. Pinterest Editorial Hero */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-centered" ref={heroRef}>
            <div className="hero-spotlight" aria-hidden="true" />
            <div className="hero-wordmark-wrap hero-stagger-2">
              <span className="hero-coord-mark hero-coord-mark--left" aria-hidden="true">+ 59°56′</span>
              <span className="hero-micro-pill hero-micro-pill--left glass-panel">
                ✦ Ответы по заметкам
              </span>
              <h1 className="hero-brand-title">
                {APP_CONFIG.name}
                <span className="hero-brand-dot">.</span>
              </h1>
              <span className="hero-micro-pill hero-micro-pill--right glass-panel">
                ✦ Авто-папки
              </span>
              <span className="hero-micro-pill hero-micro-pill--top glass-panel">
                iPadOS · Без сети
              </span>
              <span className="hero-coord-mark hero-coord-mark--right" aria-hidden="true">30°18′ +</span>
            </div>

            <svg className="hero-ink-line" viewBox="0 0 360 20" fill="none" aria-hidden="true">
              <path
                className="hero-ink-line__path"
                d="M8 13C95 3 220 17 352 7"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            <p className="hero-slogan-below hero-stagger-3">{APP_CONFIG.slogan}</p>

            <p className="hero-centered-subtitle hero-stagger-4">
              Вы просто пишете — {APP_CONFIG.name} сам раскладывает заметки по папкам и
              отвечает на вопросы по всему, что вы записали. Полностью на iPad, без интернета.
            </p>

            <div className="hero-actions-center hero-stagger-4">
              <Link to="/preorder" className="btn-capsule">
                <span>Предзаказать</span>
                <span className="btn-capsule__circle" aria-hidden="true">→</span>
              </Link>
              <Link to="/features" className="btn-pill-outline">
                Попробовать на iPad-демо
              </Link>
            </div>

            <div className="hero-pillars-strip hero-stagger-5">
              <div className="hero-pillar glass-panel">
                <span className="hero-pillar__num">01</span>
                <div>
                  <strong>Авто-папки из «Входящих»</strong>
                  <small>Заметки сами распределяются по темам</small>
                </div>
              </div>
              <div className="hero-pillar glass-panel">
                <span className="hero-pillar__num">02</span>
                <div>
                  <strong>Ответы по вашим записям</strong>
                  <small>Локальный поиск по смыслу без сети</small>
                </div>
              </div>
              <div className="hero-pillar glass-panel">
                <span className="hero-pillar__num">03</span>
                <div>
                  <strong>Бесконечный лист, A4 и PDF</strong>
                  <small>Клетка, точка, линейка и свои шаблоны</small>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-showcase-stage hero-stagger-5">
            <div className="floating-callout floating-callout--left glass-panel">
              <span className="demo-pill">Холст и A4</span>
              <strong>Бесконечные листы, A4 и ваши шаблоны</strong>
              <p>Клетка, линейка, точка, чистая бумага или собственный макет.</p>
            </div>

            <div className="hero-ipad-center">
              <IpadMockup />
            </div>

            <div className="floating-callout floating-callout--right glass-panel">
              <span className="demo-pill">Офлайн · PDF</span>
              <strong>Свободный перенос файлов</strong>
              <p>Выгружайте заметки в PDF и загружайте документы на планшет.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Объёмные тактильные папки */}
      <section className="page-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">Порядок без усилий</span>
              <h2 className="section-title">Папки, которые сами собирают заметки</h2>
              <p className="section-subtitle">
                Наведите на папку или нажмите на неё, чтобы приоткрыть карман и заглянуть в листы.
              </p>
            </div>
            <Link to="/features" className="btn-pill-outline">
              Открыть симулятор iPad →
            </Link>
          </div>

          <div className="folders-grid">
            {PREVIEW_FOLDERS.map((folder) => {
              const isOpen = activeFolder === folder.id;
              return (
                <button
                  key={folder.id}
                  type="button"
                  className={`folder-card ${isOpen ? 'is-open' : ''}`}
                  onClick={() => setActiveFolder(isOpen ? null : folder.id)}
                >
                  <div className="folder-back" aria-hidden="true">
                    <span className="folder-tab-ear" />
                  </div>

                  <div className="folder-papers" aria-hidden="true">
                    <span className="folder-paper folder-paper--1" />
                    <span className="folder-paper folder-paper--2" />
                    <span className="folder-paper folder-paper--3" />
                  </div>

                  <div className="folder-front glass-panel">
                    <div className="folder-front__top">
                      <span className="folder-dot" />
                      <span className="folder-count">{folder.count}</span>
                    </div>
                    <h3 className="folder-title">{folder.title}</h3>
                    <p className="folder-preview">{folder.preview}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Ключевые преимущества */}
      <section className="page-section">
        <div className="container">
          <span className="section-eyebrow">Принципы {APP_CONFIG.name}</span>
          <h2 className="section-title">Создано для приватных заметок на iPad</h2>

          <div className="advantages-grid">
            {ADVANTAGES.map((item) => (
              <article
                key={item.title}
                className={`advantage-card ${
                  item.tone === 'dark' ? 'dark-card' : 'surface-card'
                }`}
              >
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Свежие новости */}
      <section className="page-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">Ход разработки</span>
              <h2 className="section-title">Свежие новости</h2>
            </div>
            <Link to="/news" className="btn-pill-outline">
              Все новости →
            </Link>
          </div>

          <div className="news-preview-grid">
            {latestNews.map((item) => (
              <article key={item.slug} className="news-preview-card surface-card">
                <div className="news-preview-card__meta">
                  <span className="demo-pill">{item.category}</span>
                  <span>Демо · {item.date}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <Link to={`/news/${item.slug}`} className="news-preview-card__link">
                  Читать подробнее →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Нижняя стеклянная полоса */}
      <section className="page-section">
        <div className="container">
          <Link to="/preorder" className="cta-glass-bar glass-panel">
            <div className="cta-glass-bar__left">
              <span className="demo-pill">Без оплаты</span>
              <div>
                <h2>Оформите предзаказ на {APP_CONFIG.name}</h2>
                <p>Укажите модель iPad и Apple Pencil — заявка появится в личном кабинете.</p>
              </div>
            </div>
            <span className="cta-glass-bar__arrow" aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
