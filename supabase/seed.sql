-- ============================================================
-- KOMPRA Partner Portal — Seed Data
-- Run AFTER schema.sql
-- ============================================================

-- Partner UUID (fixed for referencing in transactions)
-- a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11

INSERT INTO public.partners (id, name, commission_rate)
VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Первый Бит', 0.30)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- COUNTERPARTIES (6 demo companies from spec)
-- ============================================================

INSERT INTO public.counterparties (bin, name, type, address, registered_on, vat, k_score, risk_level, flags, positives, sources, risk_summary)
VALUES

-- 1. Низкий риск — надёжный
('050140001234',
 'ТОО «Алтын Логистик»',
 'ТОО',
 'г. Алматы, пр. Аль-Фараби, 17',
 '2005-01-15',
 true,
 88,
 'Низкий',
 '[]'::jsonb,
 '[
   {"text": "9+ лет работы на рынке, стабильная история"},
   {"text": "Нет налоговой задолженности"},
   {"text": "Нет активных судебных разбирательств"},
   {"text": "Активный поставщик в системе госзакупок"}
 ]'::jsonb,
 '[
   {"name": "КГД МФ РК", "status": "ok"},
   {"name": "Реестр госзакупок", "status": "ok"},
   {"name": "БД судебных актов", "status": "ok"},
   {"name": "Реестр налогоплательщиков НДС", "status": "ok"}
 ]'::jsonb,
 'Надёжный контрагент, чистая история. Рекомендация: заключать договор.'
),

-- 2. Низкий риск — минорные моменты
('110340005678',
 'ТОО «Тенгри Агро»',
 'ТОО',
 'г. Нур-Султан, ул. Кенесары, 40',
 '2011-03-22',
 true,
 76,
 'Низкий',
 '[
   {"severity": "low", "text": "Одно погашенное судебное дело 2021 г. (истец — сама компания)"}
 ]'::jsonb,
 '[
   {"text": "Нет налоговой задолженности"},
   {"text": "Все судебные дела закрыты"},
   {"text": "Стабильная выручка последние 3 года"}
 ]'::jsonb,
 '[
   {"name": "КГД МФ РК", "status": "ok"},
   {"name": "БД судебных актов", "status": "warning"},
   {"name": "Реестр госзакупок", "status": "ok"}
 ]'::jsonb,
 'Надёжный контрагент, минорные моменты в истории. Рекомендация: заключать договор.'
),

-- 3. Средний риск — молодой бизнес
('870515300123',
 'ИП Сериков А.Б.',
 'ИП',
 'г. Шымкент, ул. Байтурсынова, 12',
 '2023-06-01',
 false,
 61,
 'Средний',
 '[
   {"severity": "medium", "text": "Регистрация менее 1 года назад"},
   {"severity": "medium", "text": "Низкие задекларированные обороты"},
   {"severity": "low", "text": "Не является плательщиком НДС"}
 ]'::jsonb,
 '[
   {"text": "Нет налоговой задолженности"},
   {"text": "Нет судебных разбирательств"}
 ]'::jsonb,
 '[
   {"name": "КГД МФ РК", "status": "ok"},
   {"name": "БД судебных актов", "status": "ok"},
   {"name": "Реестр НДС", "status": "warning"}
 ]'::jsonb,
 'Молодой бизнес, недостаточно данных для полной оценки. Рекомендация: запросить документы, работать по предоплате.'
),

-- 4. Средний риск — финансовые трудности
('071240009876',
 'ТОО «СтройМонтаж KZ»',
 'ТОО',
 'г. Алматы, ул. Розыбакиева, 88',
 '2007-12-10',
 true,
 48,
 'Средний',
 '[
   {"severity": "high", "text": "Налоговая задолженность ~4,2 млн ₸"},
   {"severity": "high", "text": "2 активных судебных дела (ответчик)"},
   {"severity": "medium", "text": "Падение выручки 2 года подряд"}
 ]'::jsonb,
 '[
   {"text": "15+ лет на рынке"},
   {"text": "Плательщик НДС"}
 ]'::jsonb,
 '[
   {"name": "КГД МФ РК", "status": "error"},
   {"name": "БД судебных актов", "status": "error"},
   {"name": "Реестр госзакупок", "status": "warning"}
 ]'::jsonb,
 'Средне-высокий риск, явные финансовые трудности. Рекомендация: только предоплата + мониторинг.'
),

-- 5. Высокий риск — признаки однодневки
('230940004321',
 'ТОО «Каспий Импорт»',
 'ТОО',
 'г. Алматы, пр. Достык, 5 (массовый адрес)',
 '2023-09-15',
 false,
 31,
 'Высокий',
 '[
   {"severity": "high", "text": "Массовый адрес регистрации (47 компаний)"},
   {"severity": "high", "text": "0 официально оформленных сотрудников"},
   {"severity": "high", "text": "Регистрация менее 1 года назад"},
   {"severity": "high", "text": "Скрытая аффилиация с ТОО «Орда Трейд»"}
 ]'::jsonb,
 '[]'::jsonb,
 '[
   {"name": "КГД МФ РК", "status": "error"},
   {"name": "Реестр массовых адресов", "status": "error"},
   {"name": "БД связанных компаний", "status": "error"}
 ]'::jsonb,
 'Множество признаков фиктивной компании. Высокий риск. Рекомендация: не заключать договор.'
),

-- 6. Критический риск — банкрот + ненадёжный поставщик
('190640007654',
 'ТОО «Орда Трейд»',
 'ТОО',
 'г. Алматы, пр. Достык, 5',
 '2019-06-20',
 false,
 19,
 'Высокий',
 '[
   {"severity": "high", "text": "Включён в реестр ненадёжных поставщиков РК"},
   {"severity": "high", "text": "Инициировано производство о банкротстве"},
   {"severity": "high", "text": "Руководитель признан злостным должником"},
   {"severity": "high", "text": "Налоговая задолженность более 18 млн ₸"},
   {"severity": "high", "text": "Скрытая аффилиация с ТОО «Каспий Импорт»"}
 ]'::jsonb,
 '[]'::jsonb,
 '[
   {"name": "Реестр ненадёжных поставщиков", "status": "error"},
   {"name": "КГД МФ РК", "status": "error"},
   {"name": "БД банкротств", "status": "error"},
   {"name": "БД судебных актов", "status": "error"}
 ]'::jsonb,
 'Критический риск. Компания на грани банкротства, в реестре ненадёжных. Рекомендация: отказать.'
)

ON CONFLICT (bin) DO NOTHING;

-- ============================================================
-- TRANSACTION HISTORY (6 months, ~₸636K total → ~₸191K commission)
-- ============================================================
-- Jan 2026: 6 subs = ₸59,400
-- Feb 2026: 8 subs = ₸79,200
-- Mar 2026: 10 subs = ₸99,000
-- Apr 2026: 11 subs + 6 singles = ₸114,840
-- May 2026: 13 subs = ₸128,700
-- Jun 2026: 15 subs + 6 singles = ₸154,440
-- TOTAL: ₸635,580 | Commission: ₸190,674

DO $$
DECLARE
  p_id uuid := 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
BEGIN

  -- January 2026 (6 subscriptions)
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'subscription', 9900, 2970,
         ('2026-01-' || LPAD((3 + n * 4)::text, 2, '0') || ' 09:00:00')::timestamptz
  FROM generate_series(1, 6) AS n;

  -- February 2026 (8 subscriptions)
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'subscription', 9900, 2970,
         ('2026-02-' || LPAD((2 + n * 3)::text, 2, '0') || ' 10:00:00')::timestamptz
  FROM generate_series(1, 8) AS n;

  -- March 2026 (10 subscriptions)
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'subscription', 9900, 2970,
         ('2026-03-' || LPAD((1 + n * 3)::text, 2, '0') || ' 11:00:00')::timestamptz
  FROM generate_series(1, 10) AS n;

  -- April 2026 (11 subscriptions + 6 singles)
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'subscription', 9900, 2970,
         ('2026-04-' || LPAD((1 + n * 2)::text, 2, '0') || ' 09:30:00')::timestamptz
  FROM generate_series(1, 11) AS n;

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'single', 990, 297,
         ('2026-04-' || LPAD((2 + n * 4)::text, 2, '0') || ' 14:00:00')::timestamptz
  FROM generate_series(1, 6) AS n;

  -- May 2026 (13 subscriptions)
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'subscription', 9900, 2970,
         ('2026-05-' || LPAD((1 + n * 2)::text, 2, '0') || ' 10:00:00')::timestamptz
  FROM generate_series(1, 13) AS n;

  -- June 2026 (15 subscriptions + 6 singles)
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'subscription', 9900, 2970,
         ('2026-06-' || LPAD(n::text, 2, '0') || ' 09:00:00')::timestamptz
  FROM generate_series(1, 6) AS n;

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'subscription', 9900, 2970,
         ('2026-06-0' || n || ' 15:00:00')::timestamptz
  FROM generate_series(1, 6) AS n;

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'subscription', 9900, 2970,
         '2026-06-07 08:00:00'::timestamptz
  FROM generate_series(1, 3) AS n;

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'single', 990, 297,
         ('2026-06-0' || n || ' 11:00:00')::timestamptz
  FROM generate_series(1, 6) AS n;

END $$;
