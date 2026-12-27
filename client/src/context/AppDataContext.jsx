import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cloudApi } from '../api/cloudApi';
import { localApi } from '../api/localApi';
import { isSupabaseConfigured, supabase } from '../api/supabaseClient';
import { APP_CONFIG } from '../config/appConfig';
import { DEMO_NEWS } from '../data/demoNews';

const AppDataContext = createContext(null);

const STORAGE_KEY = 'paperis_app_state_v6';

const INITIAL_FAQ = [
  {
    id: 'faq-1',
    q: `Нужен ли интернет для работы ${APP_CONFIG.name}?`,
    a: 'Нет. Распознавание рукописного текста, чтение сканов, автоматические папки и поиск по смыслу выполняются полностью на iPad без выхода в сеть.',
  },
  {
    id: 'faq-2',
    q: 'Какие форматы страниц и шаблонов поддерживаются?',
    a: 'Можно создавать бесконечные страницы без границ или классические листы A4. Доступны клетка, линейка, точка, чистый лист и загрузка собственных шаблонов.',
  },
  {
    id: 'faq-3',
    q: 'Можно ли перенести заметки на компьютер или телефон?',
    a: 'Да. Любую заметку или папку можно скачать в формате PDF на другое устройство, а также загрузить свои документы и сканы прямо в приложение на iPad.',
  },
  {
    id: 'faq-4',
    q: 'Как защищены мои записи?',
    a: 'Все заметки остаются только в памяти вашего iPad. Вход в приложение и отдельные папки можно закрыть с помощью Face ID или Touch ID.',
  },
  {
    id: 'faq-5',
    q: 'Нужно ли оплачивать предзаказ?',
    a: 'Нет, предзаказ полностью бесплатный и не требует ввода карты. Вы просто указываете модель iPad и наличие Apple Pencil.',
  },
  {
    id: 'faq-6',
    q: 'Где посмотреть статус моего предзаказа или вопроса?',
    a: 'Войдите в личный кабинет — там видны ваш предзаказ, заданные вопросы в поддержку и история вкладов.',
  },
];

const INITIAL_PREORDERS = [
  {
    id: 'po-1',
    fullName: 'Анна Соколова',
    email: 'anna.demo@example.com',
    ipadModel: 'iPad Air (M2)',
    hasApplePencil: true,
    status: 'active',
    createdAt: '08.12.2026',
  },
  {
    id: 'po-2',
    fullName: 'Дмитрий Волков',
    email: 'dmitry.demo@example.com',
    ipadModel: 'iPad Pro 11"',
    hasApplePencil: true,
    status: 'active',
    createdAt: '11.12.2026',
  },
];

const INITIAL_DONATIONS = [
  {
    id: 'don-1',
    name: 'Анна Соколова',
    email: 'anna.demo@example.com',
    amount: 500,
    comment: 'На развитие экспорта в PDF!',
    createdAt: '09.12.2026',
  },
  {
    id: 'don-2',
    name: 'Илья Морозов',
    email: 'ilya.demo@example.com',
    amount: 1000,
    comment: 'Очень жду релиз для iPad Air',
    createdAt: '11.12.2026',
  },
  {
    id: 'don-3',
    name: 'Екатерина Белова',
    email: 'kate.demo@example.com',
    amount: 300,
    comment: 'Спасибо за удобную работу с A4 и PDF!',
    createdAt: '12.12.2026',
  },
];

const INITIAL_TICKETS = [
  {
    id: 'tk-1',
    name: 'Дмитрий Волков',
    email: 'dmitry.demo@example.com',
    subject: 'Экспорт конспектов на ноутбук',
    message: 'Можно ли будет скачать всю папку сразу одним PDF-файлом?',
    status: 'answered',
    adminReply:
      'Да, экспорт целой папки одним многостраничным PDF-документом уже запланирован к релизу.',
    createdAt: '11.12.2026',
  },
  {
    id: 'tk-2',
    name: 'Мария Кузнецова',
    email: 'maria.demo@example.com',
    subject: 'Поддержка iPad 10-го поколения',
    message: 'Будет ли работать распознавание почерка с Apple Pencil (1-го поколения)?',
    status: 'new',
    adminReply: '',
    createdAt: '12.12.2026',
  },
];

const INITIAL_COMMENTS = [
  {
    id: 'cm-1',
    slug: 'v0-8-beta-folders-and-qa',
    authorName: 'masha_home',
    authorEmail: 'masha_home@example.com',
    text: 'Очень жду выход приложения! Мне нравится идея с авто-папками: я собираю рецепты, списки покупок и заметки по дому в одном месте, чтобы не искать по разным блокнотам.',
    createdAt: '11.12.2026',
    likes: 4,
    likedBy: [],
    replies: [
      {
        id: 'rp-1',
        authorName: 'nina_cook',
        authorEmail: 'nina_cook@example.com',
        text: 'Плюсую! Я тоже попробовала в мини-демо на сайте — круто, что рецепты сами предлагают собраться в отдельную папку.',
        createdAt: '11.12.2026',
      },
    ],
  },
  {
    id: 'cm-2',
    slug: 'v0-8-beta-folders-and-qa',
    authorName: 'kris.psy',
    authorEmail: 'kris.psy@example.com',
    text: 'Я работаю психологом и веду записи во время консультаций от руки. Для меня критично, что после релиза всё будет работать без облака и без лишней возни с сортировкой.',
    createdAt: '11.12.2026',
    likes: 5,
    likedBy: [],
    replies: [],
  },
  {
    id: 'cm-3',
    slug: 'v0-8-beta-folders-and-qa',
    authorName: 'lisa_notes',
    authorEmail: 'lisa_notes@example.com',
    text: 'Было бы здорово к релизу добавить ещё цветные обложки для папок, я учу языки сама и люблю всё разделять по темам.',
    createdAt: '12.12.2026',
    likes: 2,
    likedBy: [],
    replies: [],
  },
  {
    id: 'cm-4',
    slug: 'ipad-canvas-and-apple-pencil',
    authorName: 'oleg_sketch',
    authorEmail: 'oleg_sketch@example.com',
    text: 'Попробовал порисовать в веб-демо — идея сочетания бесконечного холста и маркера за текстом прямо классная, жду тест на реальном iPad.',
    createdAt: '27.11.2026',
    likes: 3,
    likedBy: [],
    replies: [
      {
        id: 'rp-2',
        authorName: 'lisa_notes',
        authorEmail: 'lisa_notes@example.com',
        text: 'А мне ещё очень нравится тёмный лист в точку — вечером глаза вообще не режет.',
        createdAt: '28.11.2026',
      },
    ],
  },
  {
    id: 'cm-5',
    slug: 'ipad-canvas-and-apple-pencil',
    authorName: 'daria.reads',
    authorEmail: 'daria.reads@example.com',
    text: 'Классно, что можно будет загружать свои сканы и фото на лист и свободно двигать их по холсту.',
    createdAt: '29.11.2026',
    likes: 4,
    likedBy: [],
    replies: [],
  },
  {
    id: 'cm-6',
    slug: 'models-quantization-for-ipad',
    authorName: 'artem_k',
    authorEmail: 'artem_k@example.com',
    text: 'Я вечно забываю, как назвал свою заметку по книге или курсу, так что локальный поиск по смыслу — это то, ради чего жду релиз.',
    createdAt: '19.10.2026',
    likes: 4,
    likedBy: [],
    replies: [],
  },
  {
    id: 'cm-7',
    slug: 'models-quantization-for-ipad',
    authorName: 'nina_cook',
    authorEmail: 'nina_cook@example.com',
    text: 'Здорово, что модели сжали прямо под iPad — значит, не придётся переживать за интернет на даче или в дороге.',
    createdAt: '20.10.2026',
    likes: 3,
    likedBy: [],
    replies: [],
  },
  {
    id: 'cm-8',
    slug: 'training-dataset-and-database',
    authorName: 'tim_dev',
    authorEmail: 'tim_dev@example.com',
    text: 'Правильный подход — сначала собрать и разметить хорошую базу данных с разными почерками, а потом уже строить приложение.',
    createdAt: '15.06.2026',
    likes: 5,
    likedBy: [],
    replies: [],
  },
  {
    id: 'cm-9',
    slug: 'upcoming-pdf-and-face-id',
    authorName: 'kris.psy',
    authorEmail: 'kris.psy@example.com',
    text: 'Как практикующему психологу мне очень нужен Face ID на отдельные папки — записи с сессий должны быть под защитой.',
    createdAt: '12.12.2026',
    likes: 6,
    likedBy: [],
    replies: [
      {
        id: 'rp-3',
        authorName: 'vika_lang',
        authorEmail: 'vika_lang@example.com',
        text: 'Согласна, даже для личных дневников спокойнее, когда есть блокировка по биометрии.',
        createdAt: '12.12.2026',
      },
    ],
  },
  {
    id: 'cm-10',
    slug: 'upcoming-pdf-and-face-id',
    authorName: 'sonya99',
    authorEmail: 'sonya99@example.com',
    text: 'Очень жду экспорт А4 в PDF для своих заметок по самообучению, чтобы можно было сразу скинуть на ноутбук и распечатать.',
    createdAt: '13.12.2026',
    likes: 4,
    likedBy: [],
    replies: [],
  },
];

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        user: parsed.user || null,
        news: Array.isArray(parsed.news) && parsed.news.length ? parsed.news : DEMO_NEWS,
        newsComments: Array.isArray(parsed.newsComments)
          ? parsed.newsComments
          : INITIAL_COMMENTS,
        preorders: Array.isArray(parsed.preorders) ? parsed.preorders : INITIAL_PREORDERS,
        donations: Array.isArray(parsed.donations)
          ? parsed.donations.filter((d) => d.email?.toLowerCase() !== 'piska@gmail.com')
          : INITIAL_DONATIONS,
        tickets: Array.isArray(parsed.tickets) ? parsed.tickets : INITIAL_TICKETS,
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    user: null,
    news: DEMO_NEWS,
    newsComments: INITIAL_COMMENTS,
    preorders: INITIAL_PREORDERS,
    donations: INITIAL_DONATIONS,
    tickets: INITIAL_TICKETS,
  };
}

function formatToday() {
  return new Date().toLocaleDateString('ru-RU');
}

export function AppDataProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [faq, setFaq] = useState(INITIAL_FAQ);
  const [backendOnline, setBackendOnline] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Загружаем новости, комментарии, FAQ и обращения из локальной PostgreSQL
  useEffect(() => {
    let active = true;
    async function loadFromServer() {
      try {
        const [newsList, commentsList, faqList, ticketsList] = await Promise.all([
          localApi.fetchNews(),
          localApi.fetchComments(),
          localApi.fetchFaq(),
          localApi.fetchTickets(),
        ]);
        if (!active) return;
        setState((prev) => ({
          ...prev,
          news: Array.isArray(newsList) && newsList.length ? newsList : prev.news,
          newsComments: Array.isArray(commentsList) ? commentsList : prev.newsComments,
          tickets: Array.isArray(ticketsList) ? ticketsList : prev.tickets,
        }));
        if (Array.isArray(faqList) && faqList.length) {
          setFaq(faqList);
        }
        setBackendOnline(true);
      } catch {
        // Если локальный сервер не запущен, сайт продолжает работать на демо-данных
        if (active) setBackendOnline(false);
      }
    }
    loadFromServer();
    return () => {
      active = false;
    };
  }, []);

  const syncCloudData = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const currentUser = await cloudApi.getCurrentUser();
      if (!currentUser) {
        setState((prev) => ({ ...prev, user: null }));
        return;
      }
      setState((prev) => ({ ...prev, user: currentUser }));
      try {
        const [cloudPreorders, cloudDonations] = await Promise.all([
          cloudApi.fetchCloudPreorders(),
          cloudApi.fetchCloudDonations(),
        ]);
        setState((prev) => ({
          ...prev,
          preorders: cloudPreorders,
          donations: cloudDonations,
        }));
      } catch {
        // Не сбрасываем user, если таблицы в Supabase ещё не выдали права authenticated
      }
    } catch {
      // ignore transient cloud auth errors
    }
  }, []);

  // Подключаем облачную авторизацию и данные Supabase (если заданы ключи в .env)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    syncCloudData();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      syncCloudData();
    });
    return () => {
      subscription.unsubscribe();
    };
  }, [syncCloudData]);

  async function login(email, name = '', password = '') {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured) {
      const result = await cloudApi.signInWithEmail({ email: cleanEmail, password });
      if (result.user) {
        setState((prev) => ({ ...prev, user: result.user }));
      }
      await syncCloudData();
      return result;
    }

    const isAdmin = cleanEmail === APP_CONFIG.adminEmail.toLowerCase();
    const displayName =
      name.trim() || (isAdmin ? 'Администратор' : cleanEmail.split('@')[0] || 'Пользователь');
    const user = { name: displayName, email: cleanEmail, role: isAdmin ? 'admin' : 'user' };
    setState((prev) => ({ ...prev, user }));
    return { user, needsEmailConfirm: false };
  }

  async function register(email, name = '', password = '') {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured) {
      const result = await cloudApi.signUpWithEmail({ email: cleanEmail, password, name });
      if (result.user) {
        setState((prev) => ({ ...prev, user: result.user }));
        await syncCloudData();
      }
      return result;
    }

    return login(cleanEmail, name, password);
  }

  async function logout() {
    if (isSupabaseConfigured) {
      await cloudApi.signOutCloud();
    }
    setState((prev) => ({ ...prev, user: null }));
  }

  async function savePreorder({ fullName, email, ipadModel, hasApplePencil }) {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && state.user?.id) {
      const saved = await cloudApi.upsertCloudPreorder({
        userId: state.user.id,
        fullName,
        email: cleanEmail,
        ipadModel,
        hasApplePencil,
      });
      setState((prev) => {
        const exists = prev.preorders.some((p) => p.id === saved.id);
        return {
          ...prev,
          preorders: exists
            ? prev.preorders.map((p) => (p.id === saved.id ? saved : p))
            : [saved, ...prev.preorders],
        };
      });
      return;
    }

    const newItem = {
      id: `po-${Date.now()}`,
      fullName: fullName.trim(),
      email: cleanEmail,
      ipadModel,
      hasApplePencil: Boolean(hasApplePencil),
      status: 'active',
      createdAt: formatToday(),
    };
    setState((prev) => {
      const existingIdx = prev.preorders.findIndex(
        (p) => p.email.toLowerCase() === cleanEmail && p.status === 'active'
      );
      if (existingIdx >= 0) {
        const updated = [...prev.preorders];
        updated[existingIdx] = { ...updated[existingIdx], ...newItem, id: updated[existingIdx].id };
        return { ...prev, preorders: updated };
      }
      return { ...prev, preorders: [newItem, ...prev.preorders] };
    });
  }

  async function updatePreorder(id, patch) {
    if (isSupabaseConfigured && state.user?.id) {
      const updated = await cloudApi.updateCloudPreorder(id, patch);
      setState((prev) => ({
        ...prev,
        preorders: prev.preorders.map((p) => (p.id === id ? updated : p)),
      }));
      return;
    }
    setState((prev) => ({
      ...prev,
      preorders: prev.preorders.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }

  async function addDonation({ name, email, amount, comment, paymentMethod, receiptId }) {
    if (isSupabaseConfigured && state.user?.id) {
      const created = await cloudApi.createCloudDonation({
        userId: state.user.id,
        name,
        email,
        amount,
        comment,
        paymentMethod,
        receiptId,
      });
      setState((prev) => ({ ...prev, donations: [created, ...prev.donations] }));
      return;
    }

    const entry = {
      id: `don-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      amount: Number(amount),
      comment: comment.trim() || 'Поддержка проекта',
      paymentMethod: paymentMethod || 'Банковская карта',
      receiptId: receiptId || '',
      createdAt: formatToday(),
    };
    setState((prev) => ({ ...prev, donations: [entry, ...prev.donations] }));
  }

  async function addTicket({ name, email, subject, message }) {
    try {
      const created = await localApi.createTicket({ name, email, subject, message });
      setState((prev) => ({ ...prev, tickets: [created, ...prev.tickets] }));
      return;
    } catch {
      // fallback на локальное состояние
    }
    const entry = {
      id: `tk-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      status: 'new',
      adminReply: '',
      createdAt: formatToday(),
    };
    setState((prev) => ({ ...prev, tickets: [entry, ...prev.tickets] }));
  }

  async function updateTicketStatus(id, status) {
    try {
      const updated = await localApi.updateTicketStatus(id, status, state.user?.email);
      setState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) => (String(t.id) === String(id) ? updated : t)),
      }));
      return;
    } catch {
      // fallback на локальное состояние
    }
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => (t.id === id ? { ...t, status } : t)),
    }));
  }

  async function replyToTicket(id, reply) {
    const cleanReply = String(reply || '').trim();
    if (!cleanReply) return;
    try {
      const updated = await localApi.replyTicket(id, cleanReply, state.user?.email);
      setState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) => (String(t.id) === String(id) ? updated : t)),
      }));
      return;
    } catch {
      // fallback на локальное состояние
    }
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        String(t.id) === String(id)
          ? { ...t, adminReply: cleanReply, status: 'answered' }
          : t
      ),
    }));
  }

  async function addNews({ title, category, versionTag, summary, body }) {
    try {
      const created = await localApi.createNews(
        { title, category, versionTag, summary, body },
        state.user?.email
      );
      setState((prev) => ({ ...prev, news: [created, ...prev.news] }));
      return;
    } catch {
      // fallback на локальное состояние
    }
    const slug = `${title
      .toLowerCase()
      .replace(/[^a-zа-я0-9]+/gi, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40)}-${Date.now().toString().slice(-4)}`;
    const paragraphs = body
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const entry = {
      slug: slug || `news-${Date.now()}`,
      title: title.trim(),
      category,
      versionTag: versionTag.trim() || APP_CONFIG.version,
      summary: summary.trim(),
      content: paragraphs.length ? paragraphs : [summary.trim()],
      date: formatToday(),
      isDemo: true,
    };
    setState((prev) => ({ ...prev, news: [entry, ...prev.news] }));
  }

  async function updateNews(slug, patch) {
    try {
      const updated = await localApi.updateNews(slug, patch, state.user?.email);
      setState((prev) => ({
        ...prev,
        news: prev.news.map((item) => (item.slug === slug ? updated : item)),
      }));
      return;
    } catch {
      // fallback на локальное состояние
    }
    setState((prev) => ({
      ...prev,
      news: prev.news.map((item) => {
        if (item.slug !== slug) return item;
        const content =
          typeof patch.body === 'string'
            ? patch.body
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean)
            : item.content;
        return { ...item, ...patch, content };
      }),
    }));
  }

  async function deleteNews(slug) {
    try {
      await localApi.deleteNews(slug, state.user?.email);
    } catch {
      // fallback на локальное состояние
    }
    setState((prev) => ({
      ...prev,
      news: prev.news.filter((item) => item.slug !== slug),
    }));
  }

  async function addNewsComment({ slug, authorName, authorEmail, text }) {
    try {
      const created = await localApi.createComment(slug, { authorName, authorEmail, text });
      setState((prev) => ({
        ...prev,
        newsComments: [created, ...(prev.newsComments || [])],
      }));
      return;
    } catch {
      // fallback на локальное состояние
    }
    const entry = {
      id: `cm-${Date.now()}`,
      slug,
      authorName: authorName.trim(),
      authorEmail: authorEmail.trim().toLowerCase(),
      text: text.trim(),
      createdAt: formatToday(),
      likes: 0,
      likedBy: [],
      replies: [],
    };
    setState((prev) => ({
      ...prev,
      newsComments: [entry, ...(prev.newsComments || [])],
    }));
  }

  async function toggleCommentLike(commentId, userEmail) {
    if (!userEmail) return;
    try {
      const updated = await localApi.toggleCommentLike(commentId, userEmail);
      setState((prev) => ({
        ...prev,
        newsComments: (prev.newsComments || []).map((c) =>
          String(c.id) === String(commentId) ? updated : c
        ),
      }));
      return;
    } catch {
      // fallback на локальное состояние
    }
    const cleanEmail = userEmail.trim().toLowerCase();
    setState((prev) => ({
      ...prev,
      newsComments: (prev.newsComments || []).map((c) => {
        if (c.id !== commentId) return c;
        const likedBy = c.likedBy || [];
        const hasLiked = likedBy.includes(cleanEmail);
        return {
          ...c,
          likes: Math.max(0, (c.likes || 0) + (hasLiked ? -1 : 1)),
          likedBy: hasLiked
            ? likedBy.filter((e) => e !== cleanEmail)
            : [...likedBy, cleanEmail],
        };
      }),
    }));
  }

  async function addCommentReply(commentId, { authorName, authorEmail, text }) {
    try {
      const updated = await localApi.addCommentReply(commentId, {
        authorName,
        authorEmail,
        text,
      });
      setState((prev) => ({
        ...prev,
        newsComments: (prev.newsComments || []).map((c) =>
          String(c.id) === String(commentId) ? updated : c
        ),
      }));
      return;
    } catch {
      // fallback на локальное состояние
    }
    const reply = {
      id: `rp-${Date.now()}`,
      authorName: authorName.trim(),
      authorEmail: authorEmail.trim().toLowerCase(),
      text: text.trim(),
      createdAt: formatToday(),
    };
    setState((prev) => ({
      ...prev,
      newsComments: (prev.newsComments || []).map((c) =>
        c.id === commentId ? { ...c, replies: [...(c.replies || []), reply] } : c
      ),
    }));
  }

  return (
    <AppDataContext.Provider
      value={{
        user: state.user,
        news: state.news,
        faq,
        backendOnline,
        cloudEnabled: isSupabaseConfigured,
        newsComments: state.newsComments || [],
        preorders: state.preorders,
        donations: state.donations,
        tickets: state.tickets,
        login,
        register,
        logout,
        savePreorder,
        updatePreorder,
        addDonation,
        addTicket,
        updateTicketStatus,
        replyToTicket,
        addNews,
        updateNews,
        deleteNews,
        addNewsComment,
        toggleCommentLike,
        addCommentReply,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
