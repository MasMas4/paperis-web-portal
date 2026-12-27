# Paperis — веб-портал и интерактивное демо iPad-приложения

> **Paperis. Just write.** — промо-сайт, интерактивное веб-демо редактора заметок и пользовательский портал для автономного iPad-приложения под Apple Pencil (декабрь 2026).

---

## Задача

Создать веб-систему для приложения **Paperis**, которая:
1. Знакомит пользователя с возможностями автономного iPad-приложения (рукопись, печатный текст, умные папки, поиск по заметкам без интернета) и даёт опробовать их прямо в браузере.
2. Обеспечивает публикацию новостей и таймлайна разработки, приём заявок на бесплатный предзаказ, добровольную поддержку проекта, работу с FAQ и обращениями в поддержку, а также админ-панель для управления контентом.
3. Разделяет хранение данных между локальной PostgreSQL (публичный контент и обращения) и облачной базой Supabase (учётные записи, предзаказы и история поддержки с политиками RLS).

## Решение

- Разработан одностраничный клиент на **React 19 + Vite 6 + React Router 7** с авторским дизайном на чистых CSS-переменных (без сторонних UI-библиотек), поддержкой тем, адаптивностью под `375 px`, `768 px` и `1440 px` и локальными шрифтами `Manrope` и `Caveat`.
- Реализована интерактивная мини-версия редактора на странице `/features` с двумя слоями `<canvas>` (маркер рисует строго под текстовым слоем, перо — поверх текста), масштабируемым холстом, форматом A4 и размещением изображений.
- Настроен сервер на **Node.js + Express 4** со слоистой архитектурой (`routes` → `services` → `db`) и серверной проверкой прав администратора (`requireAdmin.js`, HTTP `403`).
- Подключена облачная база **Supabase** (`Auth`, таблицы `profiles`, `preorders`, `donations`, триггер создания профиля и политики **Row Level Security**).
- Предусмотрен автоматический резервный режим новостей из `client/src/data/demoNews.js`, если сайт открыт без запущенного локального сервера.

## Результат

- 11 рабочих маршрутов и страница `404`.
- Полный CRUD новостей в локальной PostgreSQL, комментарии с лайками и ответами, обработка обращений с ответами из админ-панели.
- Синхронизация предзаказов и личного кабинета между устройствами через Supabase Auth и RLS.
- Подготовлены UML-диаграммы (Use Case и Sequence) и чек-лист проверок (`testing/checklist.md`).

---

## Стек технологий

- **Frontend:** React 19, Vite 6, React Router 7, CSS-переменные, `qrcode`, `@supabase/supabase-js`.
- **Backend:** Node.js, Express 4, `pg`, `cors`, `dotenv`.
- **Локальная БД:** PostgreSQL (таблицы `news`, `news_comments`, `faqs`, `support_tickets`).
- **Облачная платформа:** Supabase (Auth, PostgreSQL, Row Level Security).

---

## Скриншоты и диаграммы

| Главная страница | Интерактивное демо (`/features`) | Новости и таймлайн (`/news`) |
|---|---|---|
| ![Главная](docs/screenshots/01_home.png) | ![Возможности](docs/screenshots/03_features.png) | ![Таймлайн](docs/screenshots/05_news_timeline.png) |

| Админ-панель (CRUD новостей) | Мобильная версия (`375 px`) | UML-диаграмма прецедентов |
|---|---|---|
| ![Админка](docs/screenshots/12_admin_crud.png) | ![Мобильная](docs/screenshots/15_mobile_375.png) | ![Use Case](docs/images/uml_use_case.png) |

Все скриншоты собраны в папке [`docs/screenshots/`](docs/screenshots/), а UML-диаграммы (включая Mermaid-описание) — в [`docs/UML_DIAGRAMS.md`](docs/UML_DIAGRAMS.md) и [`docs/images/`](docs/images/).

---

## Структура проекта

```text
paperis-web-portal/
├── client/                     # Клиентская часть (React + Vite)
│   ├── .env.example            # Шаблон переменных окружения клиента
│   ├── public/fonts/           # Локальные шрифты Manrope и Caveat
│   └── src/
│       ├── api/                # localApi.js (Express), supabaseClient.js, cloudApi.js
│       ├── components/         # Макет iPad, шапка, подвал, 3D-папки, логотип
│       ├── config/             # appConfig.js
│       ├── context/            # AppDataContext.jsx (состояние и резервный режим)
│       ├── data/               # demoNews.js
│       ├── pages/              # 11 страниц + страница 404
│       └── styles/             # Палитра, токены, шрифты, глобальные стили
├── server/                     # Серверная часть (Node.js + Express)
│   ├── .env.example            # Шаблон переменных окружения сервера
│   ├── sql/
│   │   ├── schema.sql          # Создание таблиц PostgreSQL
│   │   └── seed.sql            # Демо-данные для старта
│   └── src/
│       ├── db/                 # postgres.js и initDb.js
│       ├── middleware/         # requireAdmin.js
│       ├── routes/             # newsRoutes.js, supportRoutes.js
│       ├── services/           # newsService.js, supportService.js
│       └── index.js            # Точка входа Express и /api/health
├── supabase/
│   └── schema_and_rls.sql      # Таблицы Supabase, триггер профилей и политики RLS
├── docs/
│   ├── UML_DIAGRAMS.md         # Диаграммы прецедентов и последовательности (Mermaid)
│   ├── images/                 # Экспортированные UML-диаграммы
│   └── screenshots/            # Скриншоты экранов (десктоп и 375 px)
├── testing/
│   └── checklist.md            # Чек-лист функциональных, безопасностных и UI-проверок
└── .gitignore
```

---

## Инструкция по запуску (Windows PowerShell)

> На Windows в PowerShell политика выполнения скриптов может блокировать `npm.ps1`, поэтому используйте `npm.cmd`.

### 1. Локальная база данных и сервер (PostgreSQL + Express)
1. Убедитесь, что PostgreSQL запущен и создана база `paperis_local`.
2. Скопируйте `server/.env.example` в `server/.env` и укажите свой пароль в `PGPASSWORD` и email администратора в `ADMIN_EMAIL`.
3. Установите зависимости и инициализируйте таблицы с тестовыми данными:
   ```powershell
   cd server
   npm.cmd install
   npm.cmd run db:init
   ```
4. Запустите сервер:
   ```powershell
   npm.cmd run dev
   ```
   Проверка работы API: `http://localhost:4000/api/health`.

### 2. Облачная база (Supabase)
1. В проекте Supabase откройте **SQL Editor**, замените `'admin@example.com'` на свой email администратора в `supabase/schema_and_rls.sql` и выполните скрипт (**Run**).
2. Скопируйте `client/.env.example` в `client/.env` и заполните `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` и `VITE_ADMIN_EMAIL`.

### 3. Клиентская часть
```powershell
cd client
npm.cmd install
npm.cmd run dev
```
Сайт откроется по адресу `http://localhost:5173`.

---

## Тестирование

Чек-лист проверок навигации, CRUD-операций, политик RLS, защиты админ-маршрутов и адаптивности оформлен в [`testing/checklist.md`](testing/checklist.md).

---

## Что сделано и что в планах

**Сделано:**
- Полная клиентская и серверная части веб-портала (React 19 + Express 4).
- Интеграция двух БД: локальной PostgreSQL и облачной Supabase с RLS.
- Интерактивный веб-прототип редактора iPad на HTML5 Canvas.
- Адаптивная вёрстка под `1440 px`, `768 px` и `375 px`.

**В планах (по дорожной карте проекта):**
- Публикация серверной части на облачном хостинге (Render / Railway) с подключением к облачной PostgreSQL.
- Развитие самого iPad-приложения (релиз запланирован на май 2027 года): экспорт в PDF формата A4, защита папок по Face ID / Touch ID, поиск по смыслу рисунка, локальное дообучение распознавания почерка и прямая синхронизация между устройствами без облачных серверов.
