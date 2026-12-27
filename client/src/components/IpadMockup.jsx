import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { APP_CONFIG } from '../config/appConfig';
import './IpadMockup.css';

const STEPS = [
  { id: 0, label: '1. Рукопись', folder: 'inbox', paper: 'dots', tool: 'pen' },
  { id: 1, label: '2. A4 и PDF', folder: 'inbox', paper: 'grid', tool: 'a4' },
  { id: 2, label: '3. В папку', folder: 'study', paper: 'grid', tool: 'pdf' },
];

const PEN_COLORS = [
  { id: 'platinum', label: 'Платина', value: '#F4F4F6' },
  { id: 'mauve', label: 'Лиловый', value: '#D8B4C6' },
  { id: 'graphite', label: 'Графит', value: '#A2A3AE' },
];

const PEN_WIDTHS = [
  { id: 'thin', label: 'Тонкое', size: 22, stroke: 1.8 },
  { id: 'medium', label: 'Среднее', size: 24, stroke: 2.8 },
  { id: 'bold', label: 'Жирное', size: 26, stroke: 4.0 },
];

const FOLDER_NOTES = {
  inbox: {
    meta: 'Входящие · Быстрая запись',
    paper: 'dots',
    note: `Архитектура ${APP_CONFIG.name}:\n1. Пишу на бесконечном листе или в A4.\n2. Папки и ответы работают без сети.`,
    answer: 'Можно выбрать точку, клетку, линейку или свой шаблон.',
    badge: 'PDF готов',
  },
  study: {
    meta: 'Папка «Учёба» · Самообучение',
    paper: 'grid',
    note: 'Английский B2 — заметки:\n1. Разница между used to и would.\n2. Повторить фразовые глаголы к пятнице.',
    answer: 'Заметка распределена в «Учёба» и готова к экспорту в PDF.',
    badge: 'Автопапка',
  },
  ideas: {
    meta: 'Папка «Идеи» · Наброски',
    paper: 'dots',
    note: 'Идеи для ремонта кухни:\n1. Тёплый матовый свет под шкафами.\n2. Убрать розетки в столешницу.',
    answer: 'Найдено ещё 3 похожие заметки про интерьер и планировку.',
    badge: 'По смыслу',
  },
  notes: {
    meta: 'Папка «Конспекты» · Личное',
    paper: 'grid',
    note: 'Заметки после встречи:\n1. Зафиксировать личные границы в работе.\n2. Вернуться к списку триггеров на неделе.',
    answer: 'Записи защищены Face ID и не покидают ваш iPad.',
    badge: 'Face ID',
  },
};

export function IpadMockup() {
  const [step, setStep] = useState(0);
  const [activeTool, setActiveTool] = useState('pen');
  const [activeFolder, setActiveFolder] = useState('inbox');
  const [isManualFolder, setIsManualFolder] = useState(false);
  const [charCount, setCharCount] = useState(FOLDER_NOTES.inbox.note.length);
  const [penColor, setPenColor] = useState(PEN_COLORS[0].value);
  const [penWidthId, setPenWidthId] = useState('medium');
  const [penType, setPenType] = useState('pen');

  const [stepSlider, setStepSlider] = useState({ left: 0, width: 0 });
  const [toolSlider, setToolSlider] = useState({ left: 0, width: 0 });
  const [folderSlider, setFolderSlider] = useState({ top: 0, height: 0 });

  const stepBtnRefs = useRef({});
  const toolBtnRefs = useRef({});
  const folderBtnRefs = useRef({});

  const currentNote = FOLDER_NOTES[activeFolder] || FOLDER_NOTES.inbox;
  const noteText = currentNote.note;

  const handleSelectFolder = (folderId) => {
    setIsManualFolder(true);
    setActiveFolder(folderId);
  };

  const handleSelectStep = (stepId) => {
    setIsManualFolder(false);
    setStep(stepId);
  };

  // Автопереключение этапов (пауза, если пользователь сам выбрал папку)
  useEffect(() => {
    if (isManualFolder) return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % STEPS.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [isManualFolder]);

  // Синхронизируем папку и инструмент при смене шага
  useEffect(() => {
    const s = STEPS[step];
    if (!isManualFolder) {
      setActiveFolder(s.folder);
    }
    setActiveTool(s.tool === 'pen' ? penType : s.tool);
  }, [step, penType, isManualFolder]);

  // Живое письмо по буквам при выборе папки или на этапах «1. Рукопись» / «3. В папку»
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || (!isManualFolder && step === 1)) {
      setCharCount(noteText.length);
      return undefined;
    }

    setCharCount(0);
    const delay = isManualFolder || step === 2 ? 22 : 36;
    const writer = setInterval(() => {
      setCharCount((prev) => {
        if (prev >= noteText.length) {
          clearInterval(writer);
          return prev;
        }
        return prev + 1;
      });
    }, delay);

    return () => clearInterval(writer);
  }, [activeFolder, step, isManualFolder, noteText]);

  const updateSliders = useCallback(() => {
    const sBtn = stepBtnRefs.current[step];
    if (sBtn) setStepSlider({ left: sBtn.offsetLeft, width: sBtn.offsetWidth });

    const tBtn = toolBtnRefs.current[activeTool];
    if (tBtn) setToolSlider({ left: tBtn.offsetLeft, width: tBtn.offsetWidth });

    const fBtn = folderBtnRefs.current[activeFolder];
    if (fBtn) setFolderSlider({ top: fBtn.offsetTop, height: fBtn.offsetHeight });
  }, [step, activeTool, activeFolder]);

  useLayoutEffect(() => {
    updateSliders();
  }, [updateSliders]);

  useEffect(() => {
    window.addEventListener('resize', updateSliders);
    return () => window.removeEventListener('resize', updateSliders);
  }, [updateSliders]);

  const current = STEPS[step];
  const activeWidth = PEN_WIDTHS.find((w) => w.id === penWidthId) || PEN_WIDTHS[1];
  const isTyping = charCount < noteText.length;
  const visibleText = noteText.slice(0, charCount);

  const folders = [
    { id: 'inbox', name: 'Входящие', count: step === 2 ? 4 : 5 },
    { id: 'study', name: 'Учёба', count: step === 2 ? 13 : 12 },
    { id: 'ideas', name: 'Идеи', count: 4 },
    { id: 'notes', name: 'Конспекты', count: 8 },
  ];

  const tools = [
    { id: 'pen', label: 'Перо', icon: 'pen' },
    { id: 'marker', label: 'Маркер' },
    { id: 'a4', label: 'A4' },
    { id: 'pdf', label: 'PDF' },
  ];

  return (
    <div className="ipad-stage">
      <div className="ipad-glow" aria-hidden="true" />
      <div className="ipad-chassis" aria-label={`Реалистичный макет ${APP_CONFIG.name} на iPad Pro`}>
        <span className="ipad-btn ipad-btn--power" aria-hidden="true" />
        <span className="ipad-btn ipad-btn--vol-up" aria-hidden="true" />
        <span className="ipad-btn ipad-btn--vol-down" aria-hidden="true" />

        <div className="ipad-bezel">
          <div className="ipad-camera-bar" aria-hidden="true">
            <span className="ipad-sensor" />
            <span className="ipad-lens" />
          </div>

          <div className={`ipad-screen ipad-screen--${isManualFolder ? currentNote.paper : current.paper}`}>
            <div className="ipados-statusbar">
              <div className="ipados-status-left">
                <div className="ipados-traffic-lights" aria-label="Кнопки управления окном">
                  <span className="tl-dot tl-dot--close" title="Закрыть" />
                  <span className="tl-dot tl-dot--min" title="Свернуть" />
                  <span className="tl-dot tl-dot--max" title="Развернуть" />
                </div>
                <span>9:41 · Вс, 13 дек</span>
              </div>
              <div className="ipados-status-icons" aria-hidden="true">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                </svg>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <rect x="5" y="11" width="14" height="10" rx="2.5" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                <span className="ipados-battery">94%</span>
              </div>
            </div>

            <div className="ipados-body">
              {/* Сайдбар с вертикальной каплей Liquid Glass */}
              <aside className="ipados-glass-sidebar">
                <div className="ipados-sidebar-brand">
                  <strong>{APP_CONFIG.name}</strong>
                  <span className="ipados-offline-pill">Офлайн</span>
                </div>

                <div className="ipados-folder-list">
                  <span
                    className="ipados-folder-slider"
                    aria-hidden="true"
                    style={{
                      transform: `translateY(${folderSlider.top}px)`,
                      height: `${folderSlider.height}px`,
                    }}
                  />
                  {folders.map((folder) => {
                    const isActive = activeFolder === folder.id;
                    return (
                      <button
                        key={folder.id}
                        type="button"
                        ref={(node) => {
                          if (node) folderBtnRefs.current[folder.id] = node;
                        }}
                        className={`ipados-folder-row ${isActive ? 'is-active' : ''}`}
                        onClick={() => handleSelectFolder(folder.id)}
                      >
                        <span className="ipados-folder-name">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z" />
                          </svg>
                          {folder.name}
                        </span>
                        <span className="ipados-folder-count">{folder.count}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="ipados-faceid-badge">
                  <span className="ipados-faceid-dot" aria-hidden="true" />
                  <span>Face ID активен</span>
                </div>
              </aside>

              <div className="ipados-canvas">
                {/* Верхнее меню инструментов с единой перетекающей каплей Liquid Glass */}
                <div className="ipados-toolbars-row">
                  <div className="ipados-liquid-toolbar" role="group" aria-label="Инструменты">
                    <span
                      className="ipados-toolbar-slider"
                      aria-hidden="true"
                      style={{
                        transform: `translateX(${toolSlider.left}px)`,
                        width: `${toolSlider.width}px`,
                      }}
                    />
                    {tools.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        ref={(node) => {
                          if (node) toolBtnRefs.current[t.id] = node;
                        }}
                        className={activeTool === t.id ? 'is-active' : ''}
                        onClick={() => {
                          setActiveTool(t.id);
                          if (t.id === 'pen' || t.id === 'marker') setPenType(t.id);
                        }}
                      >
                        {t.icon === 'pen' && (
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                          </svg>
                        )}
                        <span>{t.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Настройки Apple Pencil */}
                  <div className="ipados-pencil-settings" aria-label="Настройки пера">
                    <div className="pencil-widths">
                      {PEN_WIDTHS.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          title={`Толщина: ${w.label}`}
                          className={`pencil-width-btn ${penWidthId === w.id ? 'is-selected' : ''}`}
                          onClick={() => setPenWidthId(w.id)}
                        >
                          <span style={{ width: `${w.stroke * 2.2}px`, height: `${w.stroke * 2.2}px` }} />
                        </button>
                      ))}
                    </div>
                    <span className="pencil-divider" aria-hidden="true" />
                    <div className="pencil-colors">
                      {PEN_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          title={`Цвет: ${c.label}`}
                          className={`pencil-color-btn ${penColor === c.value ? 'is-selected' : ''}`}
                          style={{ backgroundColor: c.value }}
                          onClick={() => setPenColor(c.value)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="ipados-note-area">
                  <div className="ipados-note-meta">
                    <span>{currentNote.meta}</span>
                    <span className="demo-pill">Демо-экран</span>
                  </div>

                  <div className="ipados-handwriting-wrap">
                    <p
                      className="ipados-note-hand"
                      style={{
                        color: penColor,
                        fontSize: `${activeWidth.size}px`,
                        opacity: penType === 'marker' ? 0.78 : 1,
                      }}
                    >
                      {visibleText}
                      {isTyping && <span className="ipados-pencil-cursor" aria-hidden="true" />}
                    </p>

                    <svg
                      key={`${activeFolder}-${step}`}
                      className="ipados-live-stroke"
                      viewBox="0 0 250 26"
                      fill="none"
                      aria-hidden="true"
                      style={{ color: penColor, opacity: penType === 'marker' ? 0.55 : 0.9 }}
                    >
                      <path
                        className="ipados-live-stroke__path"
                        d="M4 17C38 7 68 22 108 11C146 2 182 21 244 8"
                        stroke="currentColor"
                        strokeWidth={activeWidth.stroke}
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div className={`ipados-answer-card ${isManualFolder || step >= 1 ? 'is-active' : ''}`}>
                    <div className="ipados-answer-card__head">
                      <span>Ответ по вашим заметкам</span>
                      {(isManualFolder || step >= 1) && (
                        <span className="ipados-pdf-badge">{currentNote.badge}</span>
                      )}
                    </div>
                    <p>{currentNote.answer}</p>
                  </div>
                </div>

                <div
                  className="ipados-step-bar"
                  role="group"
                  aria-label="Этапы демо на iPad"
                >
                  <span
                    className="ipados-step-slider"
                    aria-hidden="true"
                    style={{
                      transform: `translateX(${stepSlider.left}px)`,
                      width: `${stepSlider.width}px`,
                    }}
                  />
                  {STEPS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      ref={(node) => {
                        if (node) stepBtnRefs.current[s.id] = node;
                      }}
                      className={`ipados-step-pill ${step === s.id ? 'is-active' : ''}`}
                      onClick={() => handleSelectStep(s.id)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="ipados-home-indicator" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
