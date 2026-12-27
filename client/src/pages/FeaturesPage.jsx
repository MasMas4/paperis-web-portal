import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../config/appConfig';
import { useAppData } from '../context/AppDataContext';
import './FeaturesPage.css';

const BASE_FOLDERS = [
  { id: 'inbox', name: 'Входящие' },
  { id: 'study', name: 'Учёба' },
  { id: 'ideas', name: 'Идеи' },
  { id: 'projects', name: 'Проекты' },
];

const INITIAL_NOTES = [
  {
    id: 'n-1',
    folderId: 'inbox',
    title: 'Архитектура Paperis',
    content:
      '1. Пишу от руки или с клавиатуры на бесконечном листе.\n2. Папки, поиск и ответы по заметкам работают полностью без интернета.',
    format: 'infinite',
    pattern: 'dots',
    customBg: null,
    drawing: null,
    updatedAt: 'Сегодня, 09:41',
  },
  {
    id: 'n-2',
    folderId: 'inbox',
    title: 'Рецепт пасты с песто',
    content:
      'Базилик, кедровые орехи, твёрдый сыр, чеснок и оливковое масло. Варить пасту аль денте 8 минут.',
    format: 'infinite',
    pattern: 'dots',
    customBg: null,
    drawing: null,
    updatedAt: 'Вчера',
  },
  {
    id: 'n-3',
    folderId: 'inbox',
    title: 'Домашний рамен',
    content:
      'Бульон на куриных костях 3 часа, мисо-паста, яйцо всмятку, нори и зелёный лук.',
    format: 'infinite',
    pattern: 'dots',
    customBg: null,
    drawing: null,
    updatedAt: 'Вчера',
  },
  {
    id: 'n-4',
    folderId: 'study',
    title: 'Конспект: локальные БД',
    content:
      'PostgreSQL хранит структурированные таблицы новостей, FAQ и обращений. Связи поддерживаются через внешние ключи.',
    format: 'infinite',
    pattern: 'dots',
    customBg: null,
    drawing: null,
    updatedAt: '12 дек',
  },
  {
    id: 'n-5',
    folderId: 'study',
    title: 'Сырники на завтрак',
    content:
      'Творог 9% — 400 г, 1 желток, 2 ст. л. рисовой муки, щепотка ванили. Жарить под крышкой на тихом огне.',
    format: 'infinite',
    pattern: 'dots',
    customBg: null,
    drawing: null,
    updatedAt: '11 дек',
  },
  {
    id: 'n-6',
    folderId: 'ideas',
    title: 'Лимонный тарт',
    content:
      'Песочная основа 180 °C на 15 минут, затем крем из лимонного сока, цедры и сливочного масла.',
    format: 'infinite',
    pattern: 'dots',
    customBg: null,
    drawing: null,
    updatedAt: '10 дек',
  },
  {
    id: 'n-7',
    folderId: 'projects',
    title: 'План релиза версии 1.0',
    content:
      'Экспорт конспектов в PDF формата А4, быстрая сортировка входящих и защита заметок по Face ID.',
    format: 'infinite',
    pattern: 'dots',
    customBg: null,
    drawing: null,
    updatedAt: '09 дек',
  },
];

const COOKING_NOTE_IDS = ['n-2', 'n-3', 'n-5', 'n-6'];

const PEN_TYPES = [
  { id: 'fountain', label: 'Перьевая' },
  { id: 'pencil', label: 'Карандаш' },
  { id: 'marker', label: 'Маркер' },
  { id: 'eraser', label: 'Ластик' },
];

const PEN_SIZES = [
  { id: 'xs', size: 2, dot: 5, label: 'Тонкое (2px)' },
  { id: 's', size: 4, dot: 8, label: 'Среднее (4px)' },
  { id: 'm', size: 6, dot: 11, label: 'Широкое (6px)' },
  { id: 'l', size: 9, dot: 14, label: 'Жирное (9px)' },
];

const PEN_COLORS = [
  { id: 'platinum', hex: '#F4F4F6', label: 'Платина' },
  { id: 'mauve', hex: '#D8B4C6', label: 'Пыльная роза' },
  { id: 'spark', hex: '#C593AD', label: 'Сливовый' },
  { id: 'silver', hex: '#A2A3AE', label: 'Графит' },
  { id: 'yellow', hex: '#F3E39A', label: 'Жёлтый маркер' },
  { id: 'mint', hex: '#9ADBC8', label: 'Мятный' },
  { id: 'sky', hex: '#9AC2F3', label: 'Небесный' },
  { id: 'lavender', hex: '#C3B1F2', label: 'Лавандовый' },
];

const IOS_COLOR_GRID = [
  // Row 1: lightest tints
  '#FFFFFF', '#F7E7EE', '#F5DCF0', '#ECE3FA', '#DCEBFA', '#DCF5ED', '#FAF4D9', '#EDE7E4',
  // Row 2: soft pastels
  '#E2E2E8', '#EAC5D6', '#E4B2D8', '#D3BDF7', '#B2D1F7', '#B0E8D6', '#F4E6AD', '#D5C7C0',
  // Row 3: medium tones
  '#B6B7C2', '#D89FB9', '#CA87BA', '#B393EE', '#84B4F2', '#7ED5BA', '#EBD47D', '#B6A298',
  // Row 4: rich tones
  '#7D7E8C', '#BA6D91', '#A45A93', '#8865D4', '#528EE2', '#4FB596', '#D4B64E', '#8F776C',
  // Row 5: deep tones
  '#3A3B45', '#7D3B5A', '#6B305E', '#583B9C', '#2E5EA8', '#2E7D64', '#9A7E29', '#5A473E',
];

const PATTERNS = [
  { id: 'dots', label: 'Точка' },
  { id: 'grid', label: 'Клетка' },
  { id: 'lines', label: 'Линейка' },
  { id: 'blank', label: 'Чистый' },
];

function plainTextToHtml(text = '') {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}

function getNoteDisplayTitle(note) {
  if (!note) return 'Без названия';
  const explicit = note.title?.trim();
  if (explicit) return explicit;
  const firstLine = note.content?.trim().split('\n')[0]?.trim();
  return firstLine ? firstLine.slice(0, 34) : 'Без названия';
}

function PenTypeIcon({ type }) {
  if (type === 'fountain') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19l7-7 3 3-7 7-3-3z" />
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
        <path d="M2 2l7.586 7.586" />
      </svg>
    );
  }
  if (type === 'pencil') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      </svg>
    );
  }
  if (type === 'marker') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m9 11-6 6v3h9l3-3" />
        <path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
      <path d="M22 21H7" />
    </svg>
  );
}

export function FeaturesPage() {
  const { user } = useAppData();
  const navigate = useNavigate();

  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [customFolders, setCustomFolders] = useState([]);
  const [hasCookingFolder, setHasCookingFolder] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [activeFolderId, setActiveFolderId] = useState('inbox');
  const [activeNoteId, setActiveNoteId] = useState(INITIAL_NOTES[0].id);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [airplaneMode, setAirplaneMode] = useState(true);

  const [inputMode, setInputMode] = useState('text');
  const [penType, setPenType] = useState('fountain');
  const [penSize, setPenSize] = useState(4);
  const [penColor, setPenColor] = useState('#F4F4F6');
  const [statusNotice, setStatusNotice] = useState('');

  const [qaOpen, setQaOpen] = useState(false);
  const [qaInput, setQaInput] = useState('');
  const [qaResult, setQaResult] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draggingNoteId, setDraggingNoteId] = useState(null);
  const [dragOverFolderId, setDragOverFolderId] = useState(null);

  const [sheetLocked, setSheetLocked] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [preorderAuthError, setPreorderAuthError] = useState(false);
  const [editorSyncKey, setEditorSyncKey] = useState(0);
  const [dismissedSuggestions, setDismissedSuggestions] = useState([]);
  const [folderSuggestion, setFolderSuggestion] = useState({
    id: 'cooking-pack',
    title: 'Умная папка',
    message: 'Нашлось 4 заметки про кулинарию. Создать папку «Кулинария»?',
    targetFolderId: 'cooking',
    targetFolderName: 'Кулинария',
    noteIds: COOKING_NOTE_IDS,
  });

  const canvasRef = useRef(null);
  const markerCanvasRef = useRef(null);
  const sheetRef = useRef(null);
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const attachInputRef = useRef(null);
  const paletteRef = useRef(null);
  const settingsRef = useRef(null);
  const isDrawingRef = useRef(false);
  const panDragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const photoDragRef = useRef({
    active: false,
    mode: null,
    id: null,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    origW: 220,
  });
  const lastPointRef = useRef({ x: 0, y: 0 });
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    document.body.classList.toggle('sim-fullscreen-active', isFullscreen);
    return () => {
      document.body.classList.remove('sim-fullscreen-active');
    };
  }, [isFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  useEffect(() => {
    if (!paletteOpen) return undefined;
    const handleOutside = (e) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target)) {
        setPaletteOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [paletteOpen]);

  useEffect(() => {
    if (!settingsOpen) return undefined;
    const handleOutside = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [settingsOpen]);

  const folders = [
    ...BASE_FOLDERS,
    ...(hasCookingFolder ? [{ id: 'cooking', name: 'Кулинария' }] : []),
    ...customFolders,
  ];

  const showNotice = useCallback((text) => {
    setStatusNotice(text);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setStatusNotice(''), 2600);
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleNotes = notes.filter((note) => {
    if (normalizedQuery) {
      return (
        note.title.toLowerCase().includes(normalizedQuery) ||
        note.content.toLowerCase().includes(normalizedQuery)
      );
    }
    return note.folderId === activeFolderId;
  });

  const activeNote =
    notes.find((n) => n.id === activeNoteId) ||
    visibleNotes[0] ||
    notes[0] ||
    null;

  const updateActiveNote = useCallback(
    (patch) => {
      if (!activeNote) return;
      setNotes((prev) =>
        prev.map((n) =>
          n.id === activeNote.id
            ? { ...n, ...patch, updatedAt: 'Только что' }
            : n
        )
      );
    },
    [activeNote]
  );

  // Sync canvas dimensions and restore saved drawing when switching notes, toggling menus, or resizing
  const syncAndDrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const markerCanvas = markerCanvasRef.current;
    const sheet = sheetRef.current;
    if (!canvas || !sheet) return;

    const width = sheet.clientWidth;
    const height = sheet.clientHeight;
    if (!width || !height) return;

    const restoreLayer = (targetCanvas, dataUrl) => {
      if (!targetCanvas) return;
      if (targetCanvas.width !== width || targetCanvas.height !== height) {
        targetCanvas.width = width;
        targetCanvas.height = height;
      }
      const ctx = targetCanvas.getContext('2d');
      ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
      if (dataUrl) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
          ctx.drawImage(img, 0, 0, targetCanvas.width, targetCanvas.height);
        };
        img.src = dataUrl;
      }
    };

    restoreLayer(canvas, activeNote?.drawing);
    restoreLayer(markerCanvas, activeNote?.markerDrawing);
  }, [
    activeNote?.id,
    activeNote?.drawing,
    activeNote?.markerDrawing,
    activeNote?.format,
    sidebarOpen,
    inputMode,
    isFullscreen,
  ]);

  useEffect(() => {
    syncAndDrawCanvas();
  }, [syncAndDrawCanvas]);

  useEffect(() => {
    const onResize = () => syncAndDrawCanvas();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [syncAndDrawCanvas]);

  const getPointerPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e) => {
    if (inputMode !== 'handwriting' || !activeNote) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = getPointerPos(e);
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || inputMode !== 'handwriting') return;
    const canvas = canvasRef.current;
    const markerCanvas = markerCanvasRef.current;
    if (!canvas) return;
    const point = getPointerPos(e);

    if (penType === 'eraser') {
      [canvas, markerCanvas].forEach((layer) => {
        if (!layer) return;
        const lctx = layer.getContext('2d');
        lctx.save();
        lctx.lineCap = 'round';
        lctx.lineJoin = 'round';
        lctx.globalCompositeOperation = 'destination-out';
        lctx.lineWidth = penSize * 4;
        lctx.strokeStyle = 'rgba(0,0,0,1)';
        lctx.beginPath();
        lctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
        lctx.lineTo(point.x, point.y);
        lctx.stroke();
        lctx.restore();
      });
    } else if (penType === 'marker' && markerCanvas) {
      const mctx = markerCanvas.getContext('2d');
      mctx.save();
      mctx.lineCap = 'round';
      mctx.lineJoin = 'round';
      mctx.globalCompositeOperation = 'source-over';
      mctx.globalAlpha = 0.34;
      mctx.lineWidth = penSize * 3.4;
      mctx.strokeStyle = penColor;
      mctx.beginPath();
      mctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      mctx.lineTo(point.x, point.y);
      mctx.stroke();
      mctx.restore();
    } else {
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = 'source-over';
      if (penType === 'pencil') {
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = Math.max(1.2, penSize * 0.75);
      } else {
        const pressure = e.pressure && e.pressure > 0 ? e.pressure : 0.7;
        ctx.lineWidth = Math.max(1.5, penSize * (0.65 + pressure * 0.6));
      }
      ctx.strokeStyle = penColor;
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
      ctx.restore();
    }

    lastPointRef.current = point;
  };

  const finishStroke = (e) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    const markerCanvas = markerCanvasRef.current;
    if (canvas && e?.pointerId !== undefined) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    }
    if (canvas && activeNote) {
      updateActiveNote({
        drawing: canvas.toDataURL('image/png'),
        markerDrawing: markerCanvas ? markerCanvas.toDataURL('image/png') : null,
      });
    }
  };

  const handleClearStrokes = () => {
    [canvasRef.current, markerCanvasRef.current].forEach((layer) => {
      if (!layer) return;
      const ctx = layer.getContext('2d');
      ctx.clearRect(0, 0, layer.width, layer.height);
    });
    updateActiveNote({ drawing: null, markerDrawing: null });
    showNotice('Штрихи очищены');
  };

  const handleCreateNote = () => {
    const newNote = {
      id: `n-${Date.now()}`,
      folderId: activeFolderId,
      title: '',
      showTitle: false,
      content: '',
      format: 'infinite',
      pattern: 'dots',
      customBg: null,
      drawing: null,
      updatedAt: 'Только что',
    };
    setNotes((prev) => [newNote, ...prev]);
    setActiveNoteId(newNote.id);
    setSearchQuery('');
    showNotice('Создана новая заметка');
  };

  const handleDeleteNote = () => {
    if (!activeNote) return;
    const remaining = notes.filter((n) => n.id !== activeNote.id);
    setNotes(remaining);
    const nextInFolder = remaining.find((n) => n.folderId === activeFolderId);
    setActiveNoteId(nextInFolder?.id || remaining[0]?.id || null);
    showNotice('Заметка удалена');
  };

  const handleFolderSelect = (folderId) => {
    setActiveFolderId(folderId);
    setSearchQuery('');
    const first = notes.find((n) => n.folderId === folderId);
    if (first) setActiveNoteId(first.id);
  };

  const handleGroupCooking = () => {
    setHasCookingFolder(true);
    setNotes((prev) =>
      prev.map((n) =>
        COOKING_NOTE_IDS.includes(n.id) ? { ...n, folderId: 'cooking' } : n
      )
    );
    setActiveFolderId('cooking');
    setActiveNoteId('n-2');
    showNotice('4 заметки собраны в папку «Кулинария»');
  };

  const handleUploadTemplate = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateActiveNote({ pattern: 'custom', customBg: reader.result });
      showNotice(`Шаблон «${file.name}» применён`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportPdf = () => {
    if (!activeNote) return;
    const printWin = window.open('', '_blank', 'width=820,height=960');
    if (!printWin) {
      showNotice('Разрешите всплывающие окна для сохранения в PDF');
      return;
    }

    const esc = (str = '') =>
      String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const attachmentsHtml = (activeNote.attachments || [])
      .map(
        (att) =>
          `<div style="margin-top:14px;"><img src="${att.dataUrl}" alt="${esc(att.name)}" style="max-width:100%;border-radius:8px;border:1px solid #ddd;" /></div>`
      )
      .join('');

    const markerHtml = activeNote.markerDrawing
      ? `<div style="margin-top:14px;"><div style="font-size:12px;color:#666;margin-bottom:4px;">Выделения маркером:</div><img src="${activeNote.markerDrawing}" alt="Маркер" style="max-width:100%;background:#15151a;border-radius:8px;padding:8px;" /></div>`
      : '';

    const drawingHtml = activeNote.drawing
      ? `<div style="margin-top:14px;"><div style="font-size:12px;color:#666;margin-bottom:4px;">Рукописные пометки:</div><img src="${activeNote.drawing}" alt="Рукопись" style="max-width:100%;background:#15151a;border-radius:8px;padding:8px;" /></div>`
      : '';

    printWin.document.write(`<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <title>${esc(activeNote.title || 'Заметка')} — Paperis</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #16161b; padding: 36px; max-width: 740px; margin: 0 auto; line-height: 1.6; }
    .meta { font-size: 12px; color: #666; margin-bottom: 12px; border-bottom: 1px solid #e5e5ea; padding-bottom: 8px; }
    h1 { font-size: 24px; margin: 0 0 14px; }
    .body { white-space: pre-wrap; font-size: 15px; }
  </style>
</head>
<body>
  <div class="meta">Paperis · Формат: ${activeNote.format === 'a4' ? 'Классический A4' : 'Бесконечный холст'}</div>
  <h1>${esc(activeNote.title || 'Без названия')}</h1>
  <div class="body">${esc(activeNote.content || '')}</div>
  ${markerHtml}
  ${drawingHtml}
  ${attachmentsHtml}
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    printWin.document.close();
    showNotice('Открыто окно сохранения в PDF');
  };

  const answerNotesQuery = (queryText) => {
    const clean = queryText.trim();
    if (!clean) return;

    const synonymGroups = [
      ['рецепт', 'кулинар', 'готов', 'еда', 'паст', 'рамен', 'сырник', 'тарт'],
      ['бд', 'баз', 'postgresql', 'таблиц', 'ключ', 'хранит'],
      ['релиз', 'план', 'pdf', 'верси', 'экспорт', 'face'],
    ];

    const rawTokens = clean
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2);

    const expandedTokens = new Set(rawTokens);
    rawTokens.forEach((tok) => {
      synonymGroups.forEach((group) => {
        if (group.some((g) => tok.includes(g) || g.includes(tok))) {
          group.forEach((g) => expandedTokens.add(g));
        }
      });
    });

    const scored = notes
      .map((note) => {
        const haystack = `${note.title} ${note.content}`.toLowerCase();
        let score = 0;
        expandedTokens.forEach((tok) => {
          if (note.title.toLowerCase().includes(tok)) score += 3;
          if (note.content.toLowerCase().includes(tok)) score += 2;
          else if (haystack.includes(tok)) score += 1;
        });
        return { note, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (scored.length === 0) {
      setQaResult({
        query: clean,
        answer: 'По вашему запросу в локальных заметках совпадений не найдено.',
        matches: [],
      });
      return;
    }

    const top = scored[0].note;
    const snippet = top.content ? top.content.replace(/\s+/g, ' ').slice(0, 140) : '';
    setQaResult({
      query: clean,
      answer: `Найдено заметок: ${scored.length}. Главное из «${top.title}»: ${snippet}`,
      matches: scored.map((s) => s.note),
    });
  };

  const handleAutoSortNote = () => {
    if (!activeNote) return;
    const text = `${activeNote.title} ${activeNote.content}`.toLowerCase();
    let targetFolder = 'inbox';
    if (/(рецепт|паст|рамен|сырник|тарт|кулинар|завтрак|готов)/.test(text)) {
      targetFolder = 'cooking';
      setHasCookingFolder(true);
    } else if (/(конспект|бд|postgresql|лекц|учёб|экзамен|курс)/.test(text)) {
      targetFolder = 'study';
    } else if (/(релиз|план|проект|экспорт|pdf|архитектур)/.test(text)) {
      targetFolder = 'projects';
    } else if (/(иде|схем|эскиз|мысл|дизайн)/.test(text)) {
      targetFolder = 'ideas';
    }

    const folderName =
      targetFolder === 'cooking'
        ? 'Кулинария'
        : BASE_FOLDERS.find((f) => f.id === targetFolder)?.name || 'Входящие';

    updateActiveNote({ folderId: targetFolder });
    setActiveFolderId(targetFolder);
    showNotice(`Автосортировка: перенесено в «${folderName}»`);
  };

  const handleAttachPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeNote) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 760;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const offscreen = document.createElement('canvas');
        offscreen.width = Math.round(img.width * scale);
        offscreen.height = Math.round(img.height * scale);
        const ctx = offscreen.getContext('2d');
        ctx.drawImage(img, 0, 0, offscreen.width, offscreen.height);
        const dataUrl = offscreen.toDataURL('image/jpeg', 0.78);
        const offset = (activeNote.attachments?.length || 0) * 18;
        const nextAtt = {
          id: `att-${Date.now()}`,
          name: file.name,
          dataUrl,
          x: 24 + offset,
          y: 120 + offset,
          width: 220,
        };
        updateActiveNote({
          attachments: [...(activeNote.attachments || []), nextAtt],
        });
        showNotice(`Фото «${file.name}» размещено на листе`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updateAttachment = (attId, patch) => {
    if (!activeNote) return;
    updateActiveNote({
      attachments: (activeNote.attachments || []).map((a) =>
        a.id === attId ? { ...a, ...patch } : a
      ),
    });
  };

  const handleRemoveAttachment = (attId) => {
    if (!activeNote) return;
    updateActiveNote({
      attachments: (activeNote.attachments || []).filter((a) => a.id !== attId),
    });
  };

  const handleRecognizeHandwriting = () => {
    if (!activeNote) return;
    if (!activeNote.drawing && !activeNote.markerDrawing) {
      showNotice('Сначала напишите что-нибудь пером на листе');
      return;
    }
    [canvasRef.current, markerCanvasRef.current].forEach((layer) => {
      if (!layer) return;
      const ctx = layer.getContext('2d');
      ctx.clearRect(0, 0, layer.width, layer.height);
    });
    const prefix = activeNote.content ? `${activeNote.content}\n` : '';
    const nextText = `${prefix}[Распознано с рукописи]: Конспект обновлён — нажмите, чтобы отредактировать текст.`;
    const existingHtml = activeNote.contentHtml ?? plainTextToHtml(activeNote.content);
    const nextHtml = `${existingHtml ? `${existingHtml}<br>` : ''}[Распознано с рукописи]: Конспект обновлён — нажмите, чтобы отредактировать текст.`;
    updateActiveNote({
      drawing: null,
      markerDrawing: null,
      content: nextText,
      contentHtml: nextHtml,
    });
    setEditorSyncKey((k) => k + 1);
    setInputMode('text');
    showNotice('Рукопись переведена в печатный текст');
  };

  useEffect(() => {
    setPanOffset({ x: 0, y: 0 });
    setZoom(1);
    setSheetLocked(false);
  }, [activeNote?.id, activeNote?.format]);

  useEffect(() => {
    const el = editorRef.current;
    if (!el || !activeNote) return;
    el.innerHTML = activeNote.contentHtml ?? plainTextToHtml(activeNote.content);
  }, [activeNote?.id, editorSyncKey]);

  const detectTopicFolder = (rawText) => {
    const lower = rawText.toLowerCase();
    if (/(рецепт|паст|суп|салат|готов|пирог|торт|завтрак|ужин|обед|кухн|сырник|рамен|тарт|кофе|чай)/.test(lower)) {
      return { targetFolderId: 'cooking', targetFolderName: 'Кулинария' };
    }
    if (/(конспект|лекц|бд|postgresql|sql|учёб|учеб|экзамен|зачёт|зачет|курс|семинар|домашк|математик|физик|реферат)/.test(lower)) {
      return { targetFolderId: 'study', targetFolderName: 'Учёба' };
    }
    if (/(релиз|проект|план|задач|работ|дедлайн|презентац|сайт|код|экспорт|pdf|встреч)/.test(lower)) {
      return { targetFolderId: 'projects', targetFolderName: 'Проекты' };
    }
    if (/(иде|мысл|эскиз|набросок|вдохновен|дизайн|концепт|мечт|книг|фильм)/.test(lower)) {
      return { targetFolderId: 'ideas', targetFolderName: 'Идеи' };
    }
    return null;
  };

  const maybeSuggestFolder = (noteId, currentFolderId, title, text) => {
    const suggestion = detectTopicFolder(`${title || ''} ${text || ''}`);
    if (!suggestion || suggestion.targetFolderId === currentFolderId) return;
    const key = `${noteId}:${suggestion.targetFolderId}`;
    if (dismissedSuggestions.includes(key)) return;
    setFolderSuggestion((prev) =>
      prev?.id === key
        ? prev
        : {
            id: key,
            title: 'Предложение папки',
            message: `Похоже на «${suggestion.targetFolderName}». Перенести заметку?`,
            targetFolderId: suggestion.targetFolderId,
            targetFolderName: suggestion.targetFolderName,
            noteIds: [noteId],
          }
    );
  };

  const syncEditorToNote = () => {
    const el = editorRef.current;
    if (!el || !activeNote) return;
    const html = el.innerHTML;
    const text = el.innerText;
    updateActiveNote({ contentHtml: html, content: text });
    maybeSuggestFolder(activeNote.id, activeNote.folderId, activeNote.title, text);
  };

  const applyTextFormat = (command, value = null) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, value);
    syncEditorToNote();
  };

  const handleCreateFolder = (e) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    const id = `cf-${Date.now()}`;
    setCustomFolders((prev) => [...prev, { id, name: trimmed }]);
    setActiveFolderId(id);
    setNewFolderName('');
    setCreatingFolder(false);
    showNotice(`Папка «${trimmed}» создана`);
  };

  const handleAcceptSuggestion = () => {
    if (!folderSuggestion) return;
    const { targetFolderId, targetFolderName, noteIds } = folderSuggestion;
    if (targetFolderId === 'cooking') setHasCookingFolder(true);
    setNotes((prev) =>
      prev.map((n) =>
        noteIds.includes(n.id) ? { ...n, folderId: targetFolderId } : n
      )
    );
    setActiveFolderId(targetFolderId);
    if (noteIds[0]) setActiveNoteId(noteIds[0]);
    setFolderSuggestion(null);
    showNotice(`Перенесено в папку «${targetFolderName}»`);
  };

  const handleDeclineSuggestion = () => {
    if (!folderSuggestion) return;
    setDismissedSuggestions((prev) => [...prev, folderSuggestion.id]);
    setFolderSuggestion(null);
  };

  const activeFolderIndex = Math.max(
    0,
    folders.findIndex((f) => f.id === activeFolderId)
  );

  return (
    <section className="page-section features-page">
      <div className="container">
        <div className="features-header">
          <span className="section-eyebrow">Интерактивная мини-версия</span>
          <h1 className="section-title">Попробуйте {APP_CONFIG.name} прямо здесь</h1>
          <p className="section-subtitle">
            Создавайте и редактируйте заметки, переключайте формат листа, пишите печатным
            текстом или от руки мышкой, пальцем на телефоне или Apple Pencil на iPad.
          </p>
        </div>

        {/* Realistic 4:3 iPad Pro mini-app */}
        <div className={`sim-ipad-wrapper ${isFullscreen ? 'is-fullscreen' : ''}`}>
          <div className="sim-external-bar">
            {!isFullscreen ? (
              <button
                type="button"
                className="sim-fullscreen-btn"
                onClick={() => setIsFullscreen(true)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 3h6v6" />
                  <path d="M9 21H3v-6" />
                  <path d="M21 3l-7 7" />
                  <path d="M3 21l7-7" />
                </svg>
                <span>На весь экран</span>
              </button>
            ) : (
              <button
                type="button"
                className="sim-fullscreen-btn sim-fullscreen-btn--close"
                onClick={() => setIsFullscreen(false)}
              >
                <span>× Закрыть</span>
              </button>
            )}
          </div>

          <div className="sim-ipad-chassis">
          <span className="sim-ipad-btn sim-ipad-btn--power" aria-hidden="true" />
          <span className="sim-ipad-btn sim-ipad-btn--vol-up" aria-hidden="true" />
          <span className="sim-ipad-btn sim-ipad-btn--vol-down" aria-hidden="true" />

          <div className="sim-ipad-bezel">
            <div className="sim-ipad-camera" aria-hidden="true">
              <span className="sim-camera-lens" />
              <span className="sim-camera-sensor" />
            </div>

            <div className="sim-ipad-screen">
              {/* iPadOS Status Bar */}
              <div className="sim-statusbar">
                <div className="sim-statusbar-left">
                  <div className="sim-traffic-lights" aria-hidden="true">
                    <span className="sim-dot sim-dot--close" />
                    <span className="sim-dot sim-dot--min" />
                    <span className="sim-dot sim-dot--max" />
                  </div>
                  <span className="sim-time">9:41 · Вс, 13 дек</span>
                </div>
                <div className="sim-statusbar-right">
                  <button
                    type="button"
                    className={`sim-offline-toggle ${airplaneMode ? 'is-offline' : ''}`}
                    onClick={() => setAirplaneMode((v) => !v)}
                    title="Переключить режим без сети"
                  >
                    {airplaneMode ? '✈ В самолёте · Без сети' : 'Wi-Fi · Локально'}
                  </button>
                  <span className="sim-battery">94%</span>
                </div>
              </div>

              {/* Workspace Grid */}
              <div className={`sim-workspace ${sidebarOpen ? '' : 'is-collapsed'}`}>
                {/* Collapsible Liquid Glass Sidebar */}
                <aside
                  className="sim-sidebar"
                  aria-label="Папки и заметки"
                  aria-hidden={!sidebarOpen}
                >
                  <div className="sim-sidebar-inner">
                    <div className="sim-sidebar-top">
                      <span className="sim-brand">{APP_CONFIG.name}</span>
                      <button
                        type="button"
                        className="sim-sidebar-add-btn"
                        onClick={handleCreateNote}
                        title="Создать новую заметку"
                        aria-label="Создать новую заметку"
                      >
                        +
                      </button>
                    </div>

                    <input
                      type="search"
                      className="sim-search"
                      placeholder="Поиск по заметкам..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />

                    {/* Folders Header + Create Folder */}
                    <div className="sim-folders-header">
                      <span>Папки</span>
                      <button
                        type="button"
                        className="sim-add-folder-btn"
                        onClick={() => setCreatingFolder((v) => !v)}
                      >
                        + Папка
                      </button>
                    </div>

                    {creatingFolder && (
                      <form className="sim-new-folder-form" onSubmit={handleCreateFolder}>
                        <input
                          type="text"
                          className="sim-new-folder-input"
                          value={newFolderName}
                          onChange={(e) => setNewFolderName(e.target.value)}
                          placeholder="Название папки..."
                          autoFocus
                        />
                        <button type="submit" className="sim-new-folder-ok" aria-label="Создать">
                          ✓
                        </button>
                        <button
                          type="button"
                          className="sim-new-folder-cancel"
                          onClick={() => {
                            setCreatingFolder(false);
                            setNewFolderName('');
                          }}
                          aria-label="Отмена"
                        >
                          ×
                        </button>
                      </form>
                    )}

                    {/* Folders with Liquid Glass vertical slider */}
                    <div className="sim-folder-list">
                      <span
                        className="sim-folder-slider"
                        style={{ transform: `translateY(${activeFolderIndex * 34}px)` }}
                        aria-hidden="true"
                      />
                      {folders.map((folder) => {
                        const count = notes.filter((n) => n.folderId === folder.id).length;
                        const isActive = !normalizedQuery && activeFolderId === folder.id;
                        const isDropTarget = dragOverFolderId === folder.id;
                        return (
                          <button
                            key={folder.id}
                            type="button"
                            className={`sim-folder-btn ${isActive ? 'is-active' : ''} ${
                              isDropTarget ? 'is-drop-target' : ''
                            }`}
                            onClick={() => handleFolderSelect(folder.id)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              if (dragOverFolderId !== folder.id) {
                                setDragOverFolderId(folder.id);
                              }
                            }}
                            onDragLeave={() => {
                              if (dragOverFolderId === folder.id) {
                                setDragOverFolderId(null);
                              }
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              const noteId =
                                draggingNoteId || e.dataTransfer.getData('text/plain');
                              setDragOverFolderId(null);
                              setDraggingNoteId(null);
                              if (!noteId) return;
                              setNotes((prev) =>
                                prev.map((n) =>
                                  n.id === noteId
                                    ? { ...n, folderId: folder.id, updatedAt: 'Только что' }
                                    : n
                                )
                              );
                              setActiveFolderId(folder.id);
                              setActiveNoteId(noteId);
                              showNotice(`Перенесено в «${folder.name}»`);
                            }}
                          >
                            <span className="sim-folder-name">{folder.name}</span>
                            <span className="sim-folder-count">{count}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Notes inside active folder (or search) */}
                    <div className="sim-notes-list">
                      {visibleNotes.length === 0 ? (
                        <p className="sim-empty-notes">Заметок не найдено</p>
                      ) : (
                        visibleNotes.map((note) => (
                          <button
                            key={note.id}
                            type="button"
                            draggable
                            onDragStart={(e) => {
                              setDraggingNoteId(note.id);
                              e.dataTransfer.setData('text/plain', note.id);
                            }}
                            onDragEnd={() => {
                              setDraggingNoteId(null);
                              setDragOverFolderId(null);
                            }}
                            className={`sim-note-item ${
                              activeNote?.id === note.id ? 'is-active' : ''
                            }`}
                            onClick={() => setActiveNoteId(note.id)}
                          >
                            <span className="sim-note-title">
                              {getNoteDisplayTitle(note)}
                            </span>
                            <span className="sim-note-meta">
                              {note.format === 'a4' ? 'A4' : 'Холст'} · {note.updatedAt}
                            </span>
                          </button>
                        ))
                      )}
                    </div>

                    <div className="sim-faceid">
                      <span className="sim-faceid-dot" aria-hidden="true" />
                      <span>Face ID активен · Демо-режим</span>
                    </div>
                  </div>
                  </aside>

                {/* Main Editor Area */}
                <main className="sim-main">
                  {/* Top Liquid Glass Toolbar */}
                  <div className="sim-toolbar-row">
                    <div className="sim-toolbar-left">
                      <button
                        type="button"
                        className={`sim-icon-btn ${!sidebarOpen ? 'is-active' : ''}`}
                        onClick={() => setSidebarOpen((v) => !v)}
                        title={sidebarOpen ? 'Скрыть боковое меню' : 'Показать боковое меню'}
                        aria-label={sidebarOpen ? 'Скрыть боковое меню' : 'Показать боковое меню'}
                      >
                        ◧
                      </button>

                      <button
                        type="button"
                        className="sim-new-note-btn"
                        onClick={handleCreateNote}
                      >
                        + Новая заметка
                      </button>

                      {/* 2-Button Liquid Glass Mode Switcher */}
                      <div className="sim-liquid-toolbar" role="tablist" aria-label="Режим ввода">
                        <span
                          className="sim-toolbar-slider"
                          style={{
                            transform: `translateX(calc(${
                              inputMode === 'handwriting' ? 1 : 0
                            } * 100%))`,
                          }}
                          aria-hidden="true"
                        />
                        <button
                          type="button"
                          role="tab"
                          aria-selected={inputMode === 'text'}
                          className={`sim-tool-btn ${inputMode === 'text' ? 'is-active' : ''}`}
                          onClick={() => setInputMode('text')}
                          title="Печатный текст"
                          aria-label="Печатный текст"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 7V4h16v3" />
                            <path d="M9 20h6" />
                            <path d="M12 4v16" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={inputMode === 'handwriting'}
                          className={`sim-tool-btn ${
                            inputMode === 'handwriting' ? 'is-active' : ''
                          }`}
                          onClick={() => setInputMode('handwriting')}
                          title="Рукописный режим"
                          aria-label="Рукописный режим"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 19l7-7 3 3-7 7-3-3z" />
                            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <div className="sim-toolbar-right">
                      {activeNote?.format === 'infinite' && (
                        <div className="sim-infinite-controls">
                          <div className="sim-zoom-pill" aria-label="Масштаб холста">
                            <button
                              type="button"
                              className="sim-zoom-btn"
                              onClick={() =>
                                setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))
                              }
                              title="Уменьшить масштаб"
                              aria-label="Уменьшить масштаб"
                            >
                              −
                            </button>
                            <button
                              type="button"
                              className="sim-zoom-value"
                              onClick={() => {
                                setZoom(1);
                                setPanOffset({ x: 0, y: 0 });
                              }}
                              title="Сбросить масштаб и позицию"
                            >
                              {Math.round(zoom * 100)}%
                            </button>
                            <button
                              type="button"
                              className="sim-zoom-btn"
                              onClick={() =>
                                setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))
                              }
                              title="Увеличить масштаб"
                              aria-label="Увеличить масштаб"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            className={`sim-icon-btn ${sheetLocked ? 'is-active' : ''}`}
                            onClick={() => setSheetLocked((v) => !v)}
                            title={
                              sheetLocked
                                ? 'Лист зафиксирован (нажмите, чтобы разблокировать)'
                                : 'Зафиксировать бесконечный лист'
                            }
                            aria-label={
                              sheetLocked
                                ? 'Разблокировать лист'
                                : 'Зафиксировать лист'
                            }
                          >
                            {sheetLocked ? (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="11" width="18" height="11" rx="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                            ) : (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="11" width="18" height="11" rx="2" />
                                <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                              </svg>
                            )}
                          </button>
                        </div>
                      )}

                      <div className="sim-action-btns">
                        <button
                          type="button"
                          className={`sim-action-btn ${qaOpen ? 'sim-action-btn--accent' : ''}`}
                          onClick={() => setQaOpen((v) => !v)}
                        >
                          Спросить
                        </button>
                        <button
                          type="button"
                          className="sim-action-btn sim-action-btn--accent"
                          onClick={handleExportPdf}
                        >
                          PDF
                        </button>
                        <button
                          type="button"
                          className="sim-action-btn sim-action-btn--danger"
                          onClick={handleDeleteNote}
                          disabled={!activeNote}
                        >
                          Удалить
                        </button>
                      </div>

                      {activeNote && (
                        <div className="sim-settings-wrap" ref={settingsRef}>
                          <button
                            type="button"
                            className={`sim-icon-btn ${settingsOpen ? 'is-active' : ''}`}
                            onClick={() => setSettingsOpen((v) => !v)}
                            title="Настройки листа и заметки"
                            aria-label="Настройки листа и заметки"
                            aria-expanded={settingsOpen}
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <circle cx="12" cy="12" r="3" />
                              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.86 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                            </svg>
                          </button>

                          {settingsOpen && (
                            <div className="sim-settings-popover" role="dialog" aria-label="Настройки листа">
                              <div className="sim-settings-section">
                                <span className="sim-settings-label">Формат листа</span>
                                <div className="sim-paper-group">
                                  <button
                                    type="button"
                                    className={`sim-paper-pill ${
                                      activeNote.format === 'infinite' ? 'is-active' : ''
                                    }`}
                                    onClick={() => updateActiveNote({ format: 'infinite' })}
                                  >
                                    Бесконечный
                                  </button>
                                  <button
                                    type="button"
                                    className={`sim-paper-pill ${
                                      activeNote.format === 'a4' ? 'is-active' : ''
                                    }`}
                                    onClick={() => updateActiveNote({ format: 'a4' })}
                                  >
                                    Классический A4
                                  </button>
                                </div>
                              </div>

                              <div className="sim-settings-section">
                                <span className="sim-settings-label">Разлиновка</span>
                                <div className="sim-paper-group">
                                  {PATTERNS.map((pat) => (
                                    <button
                                      key={pat.id}
                                      type="button"
                                      className={`sim-paper-pill ${
                                        activeNote.pattern === pat.id ? 'is-active' : ''
                                      }`}
                                      onClick={() => updateActiveNote({ pattern: pat.id })}
                                    >
                                      {pat.label}
                                    </button>
                                  ))}
                                  <button
                                    type="button"
                                    className={`sim-paper-pill ${
                                      activeNote.pattern === 'custom' ? 'is-active' : ''
                                    }`}
                                    onClick={() => fileInputRef.current?.click()}
                                  >
                                    Свой шаблон
                                  </button>
                                </div>
                              </div>

                              <div className="sim-settings-section">
                                <span className="sim-settings-label">Заметка и папка</span>
                                <div className="sim-paper-group">
                                  <button
                                    type="button"
                                    className="sim-paper-pill"
                                    onClick={() => attachInputRef.current?.click()}
                                  >
                                    + Фото / скан
                                  </button>
                                  <button
                                    type="button"
                                    className="sim-autosort-btn"
                                    onClick={handleAutoSortNote}
                                  >
                                    Автосортировка
                                  </button>
                                  <button
                                    type="button"
                                    className={`sim-paper-pill ${
                                      activeNote.showTitle ? 'is-active' : ''
                                    }`}
                                    onClick={() =>
                                      updateActiveNote({ showTitle: !activeNote.showTitle })
                                    }
                                  >
                                    {activeNote.showTitle ? 'Скрыть заголовок' : '+ Заголовок'}
                                  </button>
                                </div>
                                <label className="sim-folder-select-wrap" style={{ marginTop: 4 }}>
                                  <span>Папка:</span>
                                  <select
                                    className="sim-folder-select"
                                    value={activeNote.folderId}
                                    onChange={(e) => {
                                      const nextFolder = e.target.value;
                                      updateActiveNote({ folderId: nextFolder });
                                      setActiveFolderId(nextFolder);
                                    }}
                                  >
                                    {folders.map((f) => (
                                      <option key={f.id} value={f.id}>
                                        {f.name}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleUploadTemplate}
                      />
                      <input
                        ref={attachInputRef}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleAttachPhoto}
                      />
                    </div>
                  </div>

                  {/* Offline Q&A Panel */}
                  {qaOpen && (
                    <div className="sim-qa-panel" role="region" aria-label="Спросить по заметкам">
                      <div className="sim-qa-presets">
                        {[
                          'Что про локальные БД?',
                          'Какие есть рецепты?',
                          'Что в плане релиза?',
                        ].map((q) => (
                          <button
                            key={q}
                            type="button"
                            className="sim-qa-chip"
                            onClick={() => {
                              setQaInput(q);
                              answerNotesQuery(q);
                            }}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                      <form
                        className="sim-qa-form"
                        onSubmit={(e) => {
                          e.preventDefault();
                          answerNotesQuery(qaInput);
                        }}
                      >
                        <input
                          type="text"
                          className="sim-qa-input"
                          value={qaInput}
                          onChange={(e) => setQaInput(e.target.value)}
                          placeholder="Спросите по вашим заметкам (работает без сети)..."
                        />
                        <button type="submit" className="sim-action-btn sim-action-btn--accent">
                          Найти
                        </button>
                      </form>
                      {qaResult && (
                        <div className="sim-qa-answer">
                          <p>{qaResult.answer}</p>
                          {qaResult.matches.length > 0 && (
                            <div className="sim-qa-matches">
                              {qaResult.matches.map((m) => (
                                <button
                                  key={m.id}
                                  type="button"
                                  className="sim-qa-match-btn"
                                  onClick={() => {
                                    setActiveFolderId(m.folderId);
                                    setActiveNoteId(m.id);
                                  }}
                                >
                                  Открыть: {m.title}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Contextual Rich Text Formatting Menu */}
                  {inputMode === 'text' && activeNote && (
                    <div className="sim-text-menu" role="toolbar" aria-label="Форматирование текста">
                      <button
                        type="button"
                        className="sim-format-btn"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyTextFormat('bold')}
                        title="Жирный"
                      >
                        <strong>Ж</strong>
                      </button>
                      <button
                        type="button"
                        className="sim-format-btn"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyTextFormat('italic')}
                        title="Курсив"
                      >
                        <em>К</em>
                      </button>
                      <button
                        type="button"
                        className="sim-format-btn"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyTextFormat('underline')}
                        title="Подчёркнутый"
                      >
                        <u>Ч</u>
                      </button>
                      <button
                        type="button"
                        className="sim-format-btn"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyTextFormat('strikeThrough')}
                        title="Зачёркнутый"
                      >
                        <s>S</s>
                      </button>
                      <span className="sim-divider" aria-hidden="true" />
                      <button
                        type="button"
                        className="sim-format-btn"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyTextFormat('formatBlock', 'h3')}
                        title="Заголовок"
                      >
                        H
                      </button>
                      <button
                        type="button"
                        className="sim-format-btn"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyTextFormat('insertUnorderedList')}
                        title="Маркированный список"
                      >
                        • Список
                      </button>
                      <button
                        type="button"
                        className="sim-format-btn"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyTextFormat('insertOrderedList')}
                        title="Нумерованный список"
                      >
                        1. Список
                      </button>
                    </div>
                  )}

                  {/* Contextual Handwriting Sub-menu */}
                  {inputMode === 'handwriting' && (
                    <div className="sim-handwriting-menu" role="region" aria-label="Настройки рукописи">
                      <div className="sim-pen-types">
                        {PEN_TYPES.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            className={`sim-pen-type-btn ${
                              penType === item.id ? 'is-active' : ''
                            }`}
                            onClick={() => setPenType(item.id)}
                          >
                            <PenTypeIcon type={item.id} />
                            <span>{item.label}</span>
                          </button>
                        ))}
                      </div>

                      <span className="sim-divider" aria-hidden="true" />

                      <div className="sim-pencil-sizes" aria-label="Толщина линии">
                        {PEN_SIZES.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            className={`sim-size-btn ${
                              penSize === item.size ? 'is-active' : ''
                            }`}
                            onClick={() => setPenSize(item.size)}
                            title={item.label}
                            aria-label={item.label}
                          >
                            <span
                              style={{
                                width: `${item.dot}px`,
                                height: `${item.dot}px`,
                              }}
                            />
                          </button>
                        ))}
                      </div>

                      <span className="sim-divider" aria-hidden="true" />

                      <div className="sim-pencil-colors" aria-label="Цвет чернил">
                        {PEN_COLORS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            className={`sim-color-btn ${
                              penColor.toLowerCase() === c.hex.toLowerCase() ? 'is-active' : ''
                            }`}
                            style={{ background: c.hex }}
                            onClick={() => setPenColor(c.hex)}
                            title={`Цвет: ${c.label}`}
                            aria-label={`Цвет: ${c.label}`}
                          />
                        ))}
                        <div className="sim-palette-wrap" ref={paletteRef}>
                          <button
                            type="button"
                            className={`sim-color-picker-btn ${
                              paletteOpen ||
                              !PEN_COLORS.some(
                                (c) => c.hex.toLowerCase() === penColor.toLowerCase()
                              )
                                ? 'is-active'
                                : ''
                            }`}
                            onClick={() => setPaletteOpen((v) => !v)}
                            title="Палитра цветов"
                            aria-label="Открыть палитру цветов"
                            aria-expanded={paletteOpen}
                          />
                          {paletteOpen && (
                            <div className="sim-color-popover" role="dialog" aria-label="Палитра чернил">
                              <div className="sim-color-popover-head">
                                <span
                                  className="sim-color-popover-preview"
                                  style={{ background: penColor }}
                                />
                                <span className="sim-color-popover-title">Сетка цветов</span>
                                <button
                                  type="button"
                                  className="sim-color-popover-close"
                                  onClick={() => setPaletteOpen(false)}
                                  aria-label="Закрыть палитру"
                                >
                                  ×
                                </button>
                              </div>
                              <div className="sim-color-grid">
                                {IOS_COLOR_GRID.map((hex) => (
                                  <button
                                    key={hex}
                                    type="button"
                                    className={`sim-grid-swatch ${
                                      penColor.toLowerCase() === hex.toLowerCase()
                                        ? 'is-active'
                                        : ''
                                    }`}
                                    style={{ background: hex }}
                                    onClick={() => {
                                      setPenColor(hex);
                                      setPaletteOpen(false);
                                    }}
                                    aria-label={`Выбрать цвет ${hex}`}
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        className="sim-action-btn sim-action-btn--accent sim-clear-strokes-btn"
                        onClick={handleRecognizeHandwriting}
                      >
                        В текст
                      </button>
                      <button
                        type="button"
                        className="sim-action-btn"
                        onClick={handleClearStrokes}
                      >
                        Очистить штрихи
                      </button>
                    </div>
                  )}

                  {statusNotice && (
                    <div className="sim-toast" role="status">
                      {statusNotice}
                    </div>
                  )}

                  {/* Active Writing / Drawing Sheet */}
                  <div className="sim-canvas-stage">
                    {activeNote ? (
                      <div
                        ref={sheetRef}
                        className={`sim-sheet sim-sheet--${activeNote.format} sim-pattern--${activeNote.pattern} ${
                          sheetLocked ? 'is-locked' : ''
                        }`}
                        style={{
                          ...(activeNote.pattern === 'custom' && activeNote.customBg
                            ? {
                                backgroundImage: `url(${activeNote.customBg})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                              }
                            : {}),
                          ...(activeNote.format === 'infinite' && activeNote.pattern !== 'custom'
                            ? {
                                backgroundPosition: `${panOffset.x}px ${panOffset.y}px`,
                              }
                            : {}),
                        }}
                        onPointerDown={(e) => {
                          if (sheetLocked || activeNote.format !== 'infinite') return;
                          const hitInteractive = e.target.closest(
                            '.sim-sheet-body, .sim-sheet-title, button, input, select, .sim-attachment-card'
                          );
                          if (hitInteractive && e.button !== 1) return;
                          if (inputMode === 'handwriting' && e.target === canvasRef.current && e.button !== 1) {
                            return;
                          }
                          panDragRef.current = {
                            active: true,
                            startX: e.clientX,
                            startY: e.clientY,
                            origX: panOffset.x,
                            origY: panOffset.y,
                          };
                          setIsDraggingSheet(true);
                          e.currentTarget.setPointerCapture(e.pointerId);
                        }}
                        onPointerMove={(e) => {
                          if (!panDragRef.current.active) return;
                          setPanOffset({
                            x: panDragRef.current.origX + (e.clientX - panDragRef.current.startX),
                            y: panDragRef.current.origY + (e.clientY - panDragRef.current.startY),
                          });
                        }}
                        onPointerUp={(e) => {
                          if (!panDragRef.current.active) return;
                          panDragRef.current.active = false;
                          setIsDraggingSheet(false);
                          try {
                            e.currentTarget.releasePointerCapture(e.pointerId);
                          } catch {
                            // ignore
                          }
                        }}
                        onPointerCancel={() => {
                          panDragRef.current.active = false;
                          setIsDraggingSheet(false);
                        }}
                        onWheel={(e) => {
                          if (sheetLocked || activeNote.format !== 'infinite') return;
                          if (e.ctrlKey || e.metaKey) {
                            e.preventDefault();
                            const delta = e.deltaY > 0 ? -0.1 : 0.1;
                            setZoom((z) =>
                              Math.min(1.8, Math.max(0.6, Number((z + delta).toFixed(2))))
                            );
                          } else if (e.shiftKey || Math.abs(e.deltaX) > 0) {
                            setPanOffset((prev) => ({
                              x: prev.x - e.deltaX,
                              y: prev.y - e.deltaY,
                            }));
                          }
                        }}
                      >
                        <div
                          className={`sim-sheet-content ${isDraggingSheet ? 'is-dragging' : ''}`}
                          style={
                            activeNote.format === 'infinite'
                              ? {
                                  transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
                                  transformOrigin: 'top left',
                                }
                              : undefined
                          }
                        >
                          <canvas
                            ref={markerCanvasRef}
                            className="sim-marker-canvas"
                          />

                          <div className="sim-sheet-meta">
                            <span>
                              {activeNote.format === 'a4'
                                ? 'Лист A4 · Готов к экспорту в PDF'
                                : sheetLocked
                                  ? 'Бесконечный лист зафиксирован'
                                  : 'Бесконечный холст · тяните за свободное поле'}
                            </span>
                            {!activeNote.showTitle && (
                              <button
                                type="button"
                                className="sim-sheet-title-toggle"
                                onClick={() => updateActiveNote({ showTitle: true })}
                              >
                                + Добавить заголовок
                              </button>
                            )}
                          </div>

                          {activeNote.showTitle && (
                            <input
                              type="text"
                              className="sim-sheet-title"
                              value={activeNote.title}
                              onChange={(e) => {
                                const nextTitle = e.target.value;
                                updateActiveNote({ title: nextTitle });
                                maybeSuggestFolder(
                                  activeNote.id,
                                  activeNote.folderId,
                                  nextTitle,
                                  activeNote.content
                                );
                              }}
                              placeholder="Название заметки..."
                              aria-label="Название заметки"
                            />
                          )}

                          <div
                            ref={editorRef}
                            className="sim-sheet-body"
                            contentEditable={inputMode === 'text'}
                            suppressContentEditableWarning
                            onInput={syncEditorToNote}
                            data-placeholder="Начните печатать текст, выделяйте жирным/курсивом или переключитесь на рукопись..."
                            aria-label="Текст заметки"
                          />

                          {(activeNote.attachments || []).map((att) => {
                            const scaleFactor =
                              activeNote.format === 'infinite' ? zoom : 1;
                            return (
                              <div
                                key={att.id}
                                className="sim-canvas-photo"
                                style={{
                                  left: `${att.x ?? 24}px`,
                                  top: `${att.y ?? 120}px`,
                                  width: `${att.width ?? 220}px`,
                                }}
                                onPointerDown={(e) => {
                                  if (e.target.closest('button, .sim-photo-resize')) return;
                                  e.stopPropagation();
                                  photoDragRef.current = {
                                    active: true,
                                    mode: 'move',
                                    id: att.id,
                                    startX: e.clientX,
                                    startY: e.clientY,
                                    origX: att.x ?? 24,
                                    origY: att.y ?? 120,
                                    origW: att.width ?? 220,
                                  };
                                  e.currentTarget.setPointerCapture(e.pointerId);
                                }}
                                onPointerMove={(e) => {
                                  const d = photoDragRef.current;
                                  if (!d.active || d.id !== att.id) return;
                                  e.stopPropagation();
                                  const dx = (e.clientX - d.startX) / scaleFactor;
                                  const dy = (e.clientY - d.startY) / scaleFactor;
                                  if (d.mode === 'move') {
                                    updateAttachment(att.id, {
                                      x: Math.round(d.origX + dx),
                                      y: Math.round(d.origY + dy),
                                    });
                                  } else if (d.mode === 'resize') {
                                    updateAttachment(att.id, {
                                      width: Math.min(480, Math.max(100, Math.round(d.origW + dx))),
                                    });
                                  }
                                }}
                                onPointerUp={(e) => {
                                  if (!photoDragRef.current.active) return;
                                  photoDragRef.current.active = false;
                                  try {
                                    e.currentTarget.releasePointerCapture(e.pointerId);
                                  } catch {
                                    // ignore
                                  }
                                }}
                                onPointerCancel={() => {
                                  photoDragRef.current.active = false;
                                }}
                              >
                                <img src={att.dataUrl} alt={att.name} draggable={false} />
                                <button
                                  type="button"
                                  className="sim-attachment-remove"
                                  onClick={() => handleRemoveAttachment(att.id)}
                                  title="Удалить фото"
                                  aria-label="Удалить фото"
                                >
                                  ×
                                </button>
                                <span
                                  className="sim-photo-resize"
                                  title="Изменить размер"
                                  onPointerDown={(e) => {
                                    e.stopPropagation();
                                    photoDragRef.current = {
                                      active: true,
                                      mode: 'resize',
                                      id: att.id,
                                      startX: e.clientX,
                                      startY: e.clientY,
                                      origX: att.x ?? 24,
                                      origY: att.y ?? 120,
                                      origW: att.width ?? 220,
                                    };
                                    e.currentTarget.parentElement.setPointerCapture(e.pointerId);
                                  }}
                                />
                              </div>
                            );
                          })}

                          <canvas
                            ref={canvasRef}
                            className={`sim-draw-canvas ${
                              inputMode === 'handwriting'
                                ? 'is-drawing'
                                : 'is-passthrough'
                            }`}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={finishStroke}
                            onPointerCancel={finishStroke}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="sim-empty-stage">
                        <p>Выберите заметку слева или создайте новую.</p>
                        <button
                          type="button"
                          className="sim-new-note-btn"
                          onClick={handleCreateNote}
                        >
                          + Новая заметка
                        </button>
                      </div>
                    )}
                  </div>
                </main>
              </div>

              {/* Smart Folder Mini-Notification */}
              {folderSuggestion && (
                <div className="sim-smart-banner" role="status" aria-live="polite">
                  <div className="sim-smart-banner-head">
                    <span className="sim-smart-banner-tag">{folderSuggestion.title}</span>
                  </div>
                  <p className="sim-smart-banner-text">{folderSuggestion.message}</p>
                  <div className="sim-smart-banner-actions">
                    <button
                      type="button"
                      className="sim-smart-btn sim-smart-btn--accept"
                      onClick={handleAcceptSuggestion}
                    >
                      Создать и перенести
                    </button>
                    <button
                      type="button"
                      className="sim-smart-btn sim-smart-btn--decline"
                      onClick={handleDeclineSuggestion}
                    >
                      Отклонить
                    </button>
                  </div>
                </div>
              )}

              <div className="sim-home-indicator" aria-hidden="true" />
            </div>
          </div>
          </div>
        </div>

        {/* Preorder CTA under tablet */}
        <div className="glass-panel sim-preorder-cta">
          <div className="sim-preorder-cta__text">
            <h3>Понравилась демо-версия?</h3>
            <p>
              Оформите предзаказ без оплаты, чтобы первыми получить доступ к релизу{' '}
              {APP_CONFIG.name} для iPad.
            </p>
            {preorderAuthError && !user && (
              <div className="sim-auth-error" role="alert">
                <span>Войдите или зарегистрируйтесь, чтобы оформить предзаказ.</span>
                <Link to="/auth" className="sim-account-link">
                  Войти / Зарегистрироваться →
                </Link>
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn-capsule"
            onClick={() => {
              if (!user) {
                setPreorderAuthError(true);
                return;
              }
              navigate('/preorder');
            }}
          >
            <span>Оформить предзаказ</span>
            <span className="btn-capsule__circle" aria-hidden="true">→</span>
          </button>
        </div>

        {/* Plans / Roadmap section */}
        <div className="features-roadmap">
          <span className="section-eyebrow">Планы развития</span>
          <h2 className="features-roadmap-title">Что готовится в будущих обновлениях</h2>
          <div className="features-roadmap-grid">
            <article className="glass-panel roadmap-card">
              <h3>Поиск по смыслу рисунка</h3>
              <p>
                Поиск не только по рукописному и печатному тексту, но и по эскизам,
                схемам и диаграммам на бесконечных листах.
              </p>
            </article>
            <article className="glass-panel roadmap-card">
              <h3>Дообучение прямо на iPad</h3>
              <p>
                Локальная адаптация распознавания под особенности вашего почерка
                непосредственно на планшете без внешнего компьютера.
              </p>
            </article>
            <article className="glass-panel roadmap-card">
              <h3>Синхронизация без облака</h3>
              <p>
                Прямой обмен заметками между вашими устройствами по локальной сети
                без загрузки данных на сторонние серверы.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FeaturesPage;
