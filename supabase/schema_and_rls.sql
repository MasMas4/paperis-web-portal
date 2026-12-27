-- Схема облачной базы данных Supabase для проекта Paperis
-- Включает таблицы profiles, preorders, donations и политики RLS (Row Level Security)

-- 1. Профили пользователей (связаны с auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Предзаказы приложения Paperis
CREATE TABLE IF NOT EXISTS public.preorders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  ipad_model TEXT NOT NULL,
  has_apple_pencil BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Финансовая поддержка (донат)
CREATE TABLE IF NOT EXISTS public.donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount >= 50),
  comment TEXT NOT NULL DEFAULT 'Поддержка проекта',
  payment_method TEXT NOT NULL DEFAULT 'Банковская карта',
  receipt_id TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Вспомогательная функция проверки администратора по email из JWT
-- Перед выполнением скрипта замените 'admin@example.com' на реальный email администратора
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'admin@example.com';
$$;

-- Триггер автоматического создания профиля при регистрации нового пользователя
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  assigned_role TEXT;
  user_name TEXT;
BEGIN
  assigned_role := CASE
    WHEN LOWER(NEW.email) = 'admin@example.com' THEN 'admin'
    ELSE 'user'
  END;

  user_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'name'), ''),
    SPLIT_PART(NEW.email, '@', 1)
  );

  INSERT INTO public.profiles (id, name, email, role)
  VALUES (NEW.id, user_name, LOWER(NEW.email), assigned_role)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Включение Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preorders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;

-- Политики для profiles: пользователь видит и редактирует только свой профиль, админ видит всех
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Политики для preorders: пользователь видит/создаёт/меняет только свои предзаказы, админ видит и обновляет все
DROP POLICY IF EXISTS "preorders_select_own_or_admin" ON public.preorders;
CREATE POLICY "preorders_select_own_or_admin"
  ON public.preorders FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "preorders_insert_own" ON public.preorders;
CREATE POLICY "preorders_insert_own"
  ON public.preorders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "preorders_update_own_or_admin" ON public.preorders;
CREATE POLICY "preorders_update_own_or_admin"
  ON public.preorders FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Политики для donations: пользователь видит и создаёт только свои вклады, админ видит все
DROP POLICY IF EXISTS "donations_select_own_or_admin" ON public.donations;
CREATE POLICY "donations_select_own_or_admin"
  ON public.donations FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "donations_insert_own" ON public.donations;
CREATE POLICY "donations_insert_own"
  ON public.donations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Права доступа к таблицам для авторизованных пользователей (обязательно для RLS)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.preorders TO authenticated;
GRANT SELECT, INSERT ON public.donations TO authenticated;
