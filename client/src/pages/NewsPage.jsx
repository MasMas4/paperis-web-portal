import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { APP_CONFIG } from '../config/appConfig';
import { VERSION_TIMELINE } from '../data/demoNews';
import { useAppData } from '../context/AppDataContext';
import './NewsPage.css';

const CATEGORIES = ['Все', 'Разработка', 'Обновление', 'Прототип'];

const STATUS_LABELS = {
  done: 'Пройдено',
  current: '● Текущий этап',
  planned: 'В планах',
  release: 'Релиз',
};

export function NewsPage() {
  const [selectedCategory, setSelectedCategory] = useState('Все');
  const { news } = useAppData();
  const totalStages = VERSION_TIMELINE.length;
  const maxIndex = Math.max(0, totalStages - 1);
  const currentStageIndex = Math.max(
    0,
    VERSION_TIMELINE.findIndex((s) => s.status === 'current')
  );
  const [activeIndex, setActiveIndex] = useState(currentStageIndex);
  const stageRef = useRef(null);
  const activeIndexRef = useRef(activeIndex);
  const railDraggingRef = useRef(false);
  const wheelLockRef = useRef(0);
  const cardDragRef = useRef({ active: false, startY: 0 });

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      const idx = activeIndexRef.current;
      const goingDown = e.deltaY > 12;
      const goingUp = e.deltaY < -12;
      if (!goingDown && !goingUp) return;
      if ((goingDown && idx < maxIndex) || (goingUp && idx > 0)) {
        e.preventDefault();
        const now = Date.now();
        if (now - wheelLockRef.current > 240) {
          wheelLockRef.current = now;
          setActiveIndex((prev) =>
            goingDown ? Math.min(maxIndex, prev + 1) : Math.max(0, prev - 1)
          );
        }
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [maxIndex]);

  function updateIndexFromTrackPointer(clientY, trackEl) {
    if (maxIndex === 0 || !trackEl) return;
    const rect = trackEl.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    setActiveIndex(Math.round(ratio * maxIndex));
  }

  const filteredNews =
    selectedCategory === 'Все'
      ? news
      : news.filter((item) => item.category === selectedCategory);

  return (
    <div className="news-page">
      <section className="page-section">
        <div className="container">
          <div className="news-header glass-panel">
            <div>
              <span className="section-eyebrow">Новости и ход разработки</span>
              <h1 className="section-title">Дневник проекта {APP_CONFIG.name}</h1>
              <p className="section-subtitle">
                Обновления, новые функции и история версий. Записи можно добавлять и редактировать
                через админ-панель.
              </p>
            </div>
            <span className="demo-pill">Всего новостей: {news.length}</span>
          </div>

          <div className="news-filters" role="tablist" aria-label="Фильтр новостей по категориям">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`news-filter-btn ${selectedCategory === category ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="news-grid">
            {filteredNews.map((item) => (
              <article key={item.slug} className="news-card glass-panel">
                <div className="news-card__top">
                  <span className="demo-pill">{item.category}</span>
                  <span className="news-card__version">{item.versionTag}</span>
                </div>
                <h2 className="news-card__title">{item.title}</h2>
                <p className="news-card__summary">{item.summary}</p>
                <div className="news-card__footer">
                  <span className="news-card__date">{item.date}</span>
                  <Link to={`/news/${item.slug}`} className="news-card__link">
                    Читать →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <span className="section-eyebrow">История сборок</span>
          <h2 className="section-title">Таймлайн версий</h2>

          <div className="timeline-controls-bar">
            <div className="timeline-jumps" role="group" aria-label="Быстрый переход по этапам">
              <button
                type="button"
                className={`timeline-jump-btn ${activeIndex === 0 ? 'is-active' : ''}`}
                onClick={() => setActiveIndex(0)}
              >
                Начало (Датасет)
              </button>
              <button
                type="button"
                className={`timeline-jump-btn ${
                  activeIndex === currentStageIndex ? 'is-active' : ''
                }`}
                onClick={() => setActiveIndex(currentStageIndex)}
              >
                ● Текущий этап (v0.8)
              </button>
              <button
                type="button"
                className={`timeline-jump-btn ${activeIndex === maxIndex ? 'is-active' : ''}`}
                onClick={() => setActiveIndex(maxIndex)}
              >
                Релиз · Май 2027
              </button>
            </div>
            <span className="timeline-counter">
              Колёсико или ползунок · Этап {activeIndex + 1} из {totalStages}
            </span>
          </div>

          <div className="timeline-deck">
            <div
              ref={stageRef}
              className="calendar-stage"
              aria-label="Перекидной календарь этапов"
              onPointerDown={(e) => {
                if (e.target.closest('button')) return;
                cardDragRef.current = { active: true, startY: e.clientY };
              }}
              onPointerUp={(e) => {
                if (!cardDragRef.current.active) return;
                const dy = e.clientY - cardDragRef.current.startY;
                cardDragRef.current.active = false;
                if (dy < -36) {
                  setActiveIndex((i) => Math.min(maxIndex, i + 1));
                } else if (dy > 36) {
                  setActiveIndex((i) => Math.max(0, i - 1));
                }
              }}
              onPointerCancel={() => {
                cardDragRef.current.active = false;
              }}
            >
              {VERSION_TIMELINE.map((step, idx) => {
                const offset = idx - activeIndex;
                if (offset < -1 || offset > 3) return null;

                let posClass = 'is-next-3';
                if (offset < 0) posClass = 'is-flipped';
                else if (offset === 0) posClass = 'is-front';
                else if (offset === 1) posClass = 'is-next-1';
                else if (offset === 2) posClass = 'is-next-2';

                return (
                  <article
                    key={`${step.version}-${idx}`}
                    className={`calendar-card glass-panel ${posClass} is-${step.status || 'done'}`}
                    onClick={offset > 0 && offset <= 2 ? () => setActiveIndex(idx) : undefined}
                  >
                    <div className="calendar-rings" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>

                    <div className="calendar-card__top">
                      <div className="calendar-card__version-wrap">
                        <span className="timeline-dot" aria-hidden="true" />
                        <strong className="calendar-card__version">{step.version}</strong>
                        <span className="calendar-card__date">{step.date}</span>
                      </div>
                      <span className={`calendar-status-pill is-${step.status || 'done'}`}>
                        {STATUS_LABELS[step.status] || 'Этап'}
                      </span>
                    </div>

                    <h3 className="calendar-card__title">{step.title}</h3>
                    <p className="calendar-card__note">{step.note}</p>

                    <div className="calendar-card__footer">
                      <span>Лист {idx + 1} / {totalStages}</span>
                      {offset === 0 && activeIndex < maxIndex && (
                        <button
                          type="button"
                          className="calendar-flip-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveIndex((i) => Math.min(maxIndex, i + 1));
                          }}
                        >
                          Перелистнуть ↓
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="timeline-rail" aria-label="Навигация по таймлайну">
              <button
                type="button"
                className="timeline-rail__btn"
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                disabled={activeIndex === 0}
                aria-label="Предыдущий этап"
              >
                ↑
              </button>
              <div
                className="timeline-rail__track"
                onPointerDown={(e) => {
                  railDraggingRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateIndexFromTrackPointer(e.clientY, e.currentTarget);
                }}
                onPointerMove={(e) => {
                  if (!railDraggingRef.current) return;
                  updateIndexFromTrackPointer(e.clientY, e.currentTarget);
                }}
                onPointerUp={(e) => {
                  railDraggingRef.current = false;
                  try {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  } catch {
                    // ignore
                  }
                }}
                onPointerCancel={() => {
                  railDraggingRef.current = false;
                }}
                role="slider"
                aria-label="Позиция таймлайна"
                aria-valuemin={0}
                aria-valuemax={maxIndex}
                aria-valuenow={activeIndex}
                tabIndex={0}
              >
                <span
                  className="timeline-rail__thumb"
                  style={{
                    top: `${maxIndex > 0 ? (activeIndex / maxIndex) * 72 : 0}%`,
                  }}
                />
              </div>
              <button
                type="button"
                className="timeline-rail__btn"
                onClick={() => setActiveIndex((i) => Math.min(maxIndex, i + 1))}
                disabled={activeIndex === maxIndex}
                aria-label="Следующий этап"
              >
                ↓
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
