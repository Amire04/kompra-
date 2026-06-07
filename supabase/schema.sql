-- ============================================================
-- KOMPRA Partner Portal — Schema
-- Run this in Supabase SQL Editor (Database > SQL Editor)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------
-- 1. PARTNERS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.partners (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text        NOT NULL,
  commission_rate numeric     NOT NULL DEFAULT 0.30,
  created_at      timestamptz DEFAULT now()
);

-- ------------------------------------------------------------
-- 2. PROFILES  (extends auth.users — no hard FK for flexibility)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id           uuid        PRIMARY KEY,
  role         text        NOT NULL DEFAULT 'customer'
                           CHECK (role IN ('customer', 'partner')),
  company_name text,
  partner_id   uuid        REFERENCES public.partners(id),
  created_at   timestamptz DEFAULT now()
);

-- ------------------------------------------------------------
-- 3. COUNTERPARTIES  (reference directory, seeded)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.counterparties (
  bin           text        PRIMARY KEY,
  name          text        NOT NULL,
  type          text        NOT NULL,
  address       text,
  registered_on date,
  vat           boolean     DEFAULT false,
  k_score       integer     NOT NULL CHECK (k_score BETWEEN 0 AND 100),
  risk_level    text        NOT NULL CHECK (risk_level IN ('Низкий','Средний','Высокий')),
  flags         jsonb       DEFAULT '[]',
  positives     jsonb       DEFAULT '[]',
  sources       jsonb       DEFAULT '[]',
  risk_summary  text
);

-- ------------------------------------------------------------
-- 4. CHECKS  (customer_id nullable → anonymous allowed)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.checks (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id      uuid,       -- nullable; no FK so anonymous + seeded data work
  partner_id       uuid        REFERENCES public.partners(id),
  counterparty_bin text        REFERENCES public.counterparties(bin),
  kind             text        NOT NULL CHECK (kind IN ('free','full')),
  created_at       timestamptz DEFAULT now()
);

-- ------------------------------------------------------------
-- 5. TRANSACTIONS  (customer_id nullable for seeded history)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.transactions (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id      uuid,       -- nullable; no FK for seeded demo data
  partner_id       uuid        REFERENCES public.partners(id),
  plan             text        NOT NULL CHECK (plan IN ('single','subscription')),
  amount           numeric     NOT NULL,
  commission_amount numeric    NOT NULL,
  created_at       timestamptz DEFAULT now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.partners        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.counterparties  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checks          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions    ENABLE ROW LEVEL SECURITY;

-- partners — public read
CREATE POLICY "partners_select_all" ON public.partners
  FOR SELECT USING (true);

-- counterparties — public read (teaser works without auth)
CREATE POLICY "counterparties_select_all" ON public.counterparties
  FOR SELECT USING (true);

-- profiles — own row
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated USING (id = auth.uid());

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated USING (id = auth.uid());

-- checks — anon insert; customers read own; partners read their cohort
CREATE POLICY "checks_insert_anon" ON public.checks
  FOR INSERT WITH CHECK (true);

CREATE POLICY "checks_select_customer" ON public.checks
  FOR SELECT TO authenticated
  USING (customer_id = auth.uid());

CREATE POLICY "checks_select_partner" ON public.checks
  FOR SELECT TO authenticated
  USING (
    partner_id IN (
      SELECT partner_id FROM public.profiles
      WHERE id = auth.uid() AND role = 'partner'
    )
  );

-- transactions — authenticated insert own; customers read own; partners read cohort
CREATE POLICY "transactions_insert_auth" ON public.transactions
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "transactions_select_customer" ON public.transactions
  FOR SELECT TO authenticated
  USING (customer_id = auth.uid());

CREATE POLICY "transactions_select_partner" ON public.transactions
  FOR SELECT TO authenticated
  USING (
    partner_id IN (
      SELECT partner_id FROM public.profiles
      WHERE id = auth.uid() AND role = 'partner'
    )
  );

-- ============================================================
-- TRIGGER: auto-create profile on signup
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  default_partner uuid;
BEGIN
  SELECT id INTO default_partner FROM public.partners WHERE name = 'Первый Бит' LIMIT 1;

  INSERT INTO public.profiles (id, role, company_name, partner_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer'),
    NEW.raw_user_meta_data->>'company_name',
    default_partner
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
