-- Схема локальной базы данных PostgreSQL для проекта Paperis

-- 1. Новости и релизы (главная сущность с полным CRUD из админ-панели)
CREATE TABLE IF NOT EXISTS news (
  slug VARCHAR(120) PRIMARY KEY,
  category VARCHAR(50) NOT NULL,
  version_tag VARCHAR(50) NOT NULL DEFAULT 'v0.8 Beta',
  published_date VARCHAR(20) NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  title VARCHAR(255) NOT NULL,
  summary TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Комментарии и обсуждения под новостями (связаны с таблицей news по slug)
CREATE TABLE IF NOT EXISTS news_comments (
  id SERIAL PRIMARY KEY,
  news_slug VARCHAR(120) NOT NULL REFERENCES news(slug) ON DELETE CASCADE,
  author_name VARCHAR(120) NOT NULL,
  author_email VARCHAR(160) NOT NULL,
  text TEXT NOT NULL,
  created_date VARCHAR(20) NOT NULL,
  likes INTEGER NOT NULL DEFAULT 0,
  liked_by JSONB NOT NULL DEFAULT '[]'::jsonb,
  replies JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Частые вопросы (FAQ) для страницы поддержки
CREATE TABLE IF NOT EXISTS faq (
  id SERIAL PRIMARY KEY,
  question TEXT NOT NULL UNIQUE,
  answer TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 4. Обращения пользователей в поддержку
CREATE TABLE IF NOT EXISTS support_tickets (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'new',
  admin_reply TEXT NOT NULL DEFAULT '',
  created_date VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
