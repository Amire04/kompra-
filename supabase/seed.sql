-- ============================================================
-- KOMPRA Partner Portal — Seed Data v2
-- Run AFTER schema.sql
-- ============================================================

INSERT INTO public.partners (id, name, commission_rate)
VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Первый Бит', 0.30)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- COUNTERPARTIES (v2 — extended with real Kompra API fields)
-- ============================================================

INSERT INTO public.counterparties
  (bin, name, type, address, registered_on, vat,
   k_score, risk_level, oked, head, employees, size, media_sentiment,
   connections, sanctions, offshore, pep,
   flags, positives, sources, risk_summary)
VALUES

-- 1. Низкий риск — надёжный
('050140001234',
 'ТОО «Алтын Логистик»', 'ТОО',
 'г. Алматы, пр. Аль-Фараби, 17', '2005-01-15', true,
 88, 'Низкий',
 '49410', 'Ахметов Н.С.', 120, 'Средний', 'positive',
 '[]'::jsonb, '[]'::jsonb, false, false,
 '[]'::jsonb,
 '[
   {"text":"9+ лет работы на рынке, стабильная история"},
   {"text":"Нет налоговой задолженности"},
   {"text":"Нет активных судебных разбирательств"},
   {"text":"Активный поставщик в системе госзакупок"}
 ]'::jsonb,
 '[
   {"name":"egov.kz","status":"ok"},{"name":"kgd.gov.kz","status":"ok"},
   {"name":"goszakup.gov.kz","status":"ok"},{"name":"sud.gov.kz","status":"ok"}
 ]'::jsonb,
 'Надёжный контрагент, чистая история. Рекомендация: заключать договор.'
),

-- 2. Низкий риск — минорные моменты
('110340005678',
 'ТОО «Тенгри Агро»', 'ТОО',
 'г. Нур-Султан, ул. Кенесары, 40', '2011-03-22', true,
 76, 'Низкий',
 '01110', 'Жумабеков Е.К.', 85, 'Малый', 'neutral',
 '[]'::jsonb, '[]'::jsonb, false, false,
 '[
   {"severity":"low","text":"Одно погашенное судебное дело 2021 г. (истец — сама компания)"}
 ]'::jsonb,
 '[
   {"text":"Нет налоговой задолженности"},
   {"text":"Все судебные дела закрыты"},
   {"text":"Стабильная выручка последние 3 года"}
 ]'::jsonb,
 '[
   {"name":"kgd.gov.kz","status":"ok"},{"name":"sud.gov.kz","status":"warning"},
   {"name":"goszakup.gov.kz","status":"ok"}
 ]'::jsonb,
 'Надёжный контрагент, минорные моменты в истории. Рекомендация: заключать договор.'
),

-- 3. Средний риск — молодой ИП
('870515300123',
 'ИП Сериков А.Б.', 'ИП',
 'г. Шымкент, ул. Байтурсынова, 12', '2023-06-01', false,
 61, 'Средний',
 '47190', 'Сериков А.Б.', 0, 'Микро', 'neutral',
 '[]'::jsonb, '[]'::jsonb, false, false,
 '[
   {"severity":"medium","text":"Регистрация менее 1 года назад"},
   {"severity":"medium","text":"Низкие задекларированные обороты"},
   {"severity":"low","text":"Не является плательщиком НДС"}
 ]'::jsonb,
 '[
   {"text":"Нет налоговой задолженности"},
   {"text":"Нет судебных разбирательств"}
 ]'::jsonb,
 '[
   {"name":"egov.kz","status":"ok"},{"name":"kgd.gov.kz","status":"ok"},
   {"name":"sud.gov.kz","status":"ok"}
 ]'::jsonb,
 'Молодой бизнес, недостаточно данных. Рекомендация: запросить документы, работать по предоплате.'
),

-- 4. Средний риск — финансовые трудности
('071240009876',
 'ТОО «СтройМонтаж KZ»', 'ТОО',
 'г. Алматы, ул. Розыбакиева, 88', '2007-12-10', true,
 48, 'Средний',
 '41200', 'Оспанов Р.Т.', 40, 'Малый', 'negative',
 '[]'::jsonb, '[]'::jsonb, false, false,
 '[
   {"severity":"high","text":"Налоговая задолженность ~4,2 млн ₸"},
   {"severity":"high","text":"2 активных судебных дела (ответчик)"},
   {"severity":"medium","text":"Падение выручки 2 года подряд"}
 ]'::jsonb,
 '[
   {"text":"15+ лет на рынке"},
   {"text":"Плательщик НДС"}
 ]'::jsonb,
 '[
   {"name":"kgd.gov.kz","status":"error"},{"name":"sud.gov.kz","status":"error"},
   {"name":"goszakup.gov.kz","status":"warning"},{"name":"aisoip.adilet.gov.kz","status":"error"}
 ]'::jsonb,
 'Средне-высокий риск, финансовые трудности. Рекомендация: только предоплата + мониторинг.'
),

-- 5. Высокий риск — признаки однодневки + связь с Орда Трейд
('230940004321',
 'ТОО «Каспий Импорт»', 'ТОО',
 'г. Алматы, пр. Достык, 5 (массовый адрес)', '2023-09-15', false,
 31, 'Высокий',
 '46900', 'Ким А.В.', 0, 'Микро', 'negative',
 '[{"bin":"190640007654","name":"ТОО «Орда Трейд»","relation":"общий учредитель","level":1}]'::jsonb,
 '[]'::jsonb, false, false,
 '[
   {"severity":"high","text":"Массовый адрес регистрации (47 компаний)"},
   {"severity":"high","text":"0 официально оформленных сотрудников"},
   {"severity":"high","text":"Регистрация менее 1 года назад"},
   {"severity":"high","text":"Скрытая аффилиация с ТОО «Орда Трейд» (общий учредитель Ким А.В.)"}
 ]'::jsonb,
 '[]'::jsonb,
 '[
   {"name":"egov.kz","status":"error"},{"name":"kgd.gov.kz","status":"error"},
   {"name":"reestr.nadloc.kz","status":"error"},{"name":"qamqor.gov.kz","status":"error"}
 ]'::jsonb,
 'Множество признаков фиктивной компании. Высокий риск. Рекомендация: не заключать договор.'
),

-- 6. Критический риск — банкрот + ненадёжный + связь с Каспий
('190640007654',
 'ТОО «Орда Трейд»', 'ТОО',
 'г. Алматы, пр. Достык, 5', '2019-06-20', false,
 19, 'Высокий',
 '46900', 'Ким А.В.', 0, 'Микро', 'negative',
 '[{"bin":"230940004321","name":"ТОО «Каспий Импорт»","relation":"общий учредитель","level":1}]'::jsonb,
 '[{"body":"ООН","list":"санкционный список"}]'::jsonb, false, false,
 '[
   {"severity":"high","text":"Включён в реестр ненадёжных поставщиков РК"},
   {"severity":"high","text":"Инициировано производство о банкротстве"},
   {"severity":"high","text":"Руководитель (Ким А.В.) признан злостным должником"},
   {"severity":"high","text":"Налоговая задолженность более 18 млн ₸"},
   {"severity":"high","text":"Скрытая аффилиация с ТОО «Каспий Импорт» (общий учредитель)"}
 ]'::jsonb,
 '[]'::jsonb,
 '[
   {"name":"reestr.nadloc.kz","status":"error"},{"name":"kgd.gov.kz","status":"error"},
   {"name":"aisoip.adilet.gov.kz","status":"error"},{"name":"sud.gov.kz","status":"error"},
   {"name":"kfm.gov.kz","status":"error"}
 ]'::jsonb,
 'Критический риск. Банкротство + реестр ненадёжных. Рекомендация: отказать.'
)

ON CONFLICT (bin) DO NOTHING;

-- ============================================================
-- TRANSACTION HISTORY (6 months, monthly billing framing)
-- Target: ~₸636K total → ~₸191K commission (30%)
-- ============================================================

DO $$
DECLARE
  p_id uuid := 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
BEGIN

  -- January 2026 — 4 start (₸10K each) + 2 business (₸25K each) = ₸90K
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'start', 10000, 3000,
         ('2026-01-' || LPAD((3 + n * 5)::text, 2, '0') || ' 09:00:00')::timestamptz
  FROM generate_series(1, 4) AS n;

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'business', 25000, 7500,
         ('2026-01-' || LPAD((10 + n * 8)::text, 2, '0') || ' 10:00:00')::timestamptz
  FROM generate_series(1, 2) AS n;

  -- February 2026 — 3 start + 3 business = ₸105K
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'start', 10000, 3000,
         ('2026-02-' || LPAD((2 + n * 6)::text, 2, '0') || ' 10:00:00')::timestamptz
  FROM generate_series(1, 3) AS n;

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'business', 25000, 7500,
         ('2026-02-' || LPAD((5 + n * 7)::text, 2, '0') || ' 11:00:00')::timestamptz
  FROM generate_series(1, 3) AS n;

  -- March 2026 — 2 start + 4 business = ₸120K
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'start', 10000, 3000,
         ('2026-03-' || LPAD((3 + n * 8)::text, 2, '0') || ' 09:30:00')::timestamptz
  FROM generate_series(1, 2) AS n;

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'business', 25000, 7500,
         ('2026-03-' || LPAD((2 + n * 6)::text, 2, '0') || ' 10:30:00')::timestamptz
  FROM generate_series(1, 4) AS n;

  -- April 2026 — 2 start + 3 business + 1 corporate = ₸145K
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'start', 10000, 3000,
         ('2026-04-' || LPAD((4 + n * 10)::text, 2, '0') || ' 09:00:00')::timestamptz
  FROM generate_series(1, 2) AS n;

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'business', 25000, 7500,
         ('2026-04-' || LPAD((2 + n * 7)::text, 2, '0') || ' 11:00:00')::timestamptz
  FROM generate_series(1, 3) AS n;

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  VALUES (gen_random_uuid(), gen_random_uuid(), p_id, 'corporate', 50000, 15000,
          '2026-04-15 14:00:00'::timestamptz);

  -- May 2026 — 1 start + 4 business + 1 corporate = ₸160K
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  VALUES (gen_random_uuid(), gen_random_uuid(), p_id, 'start', 10000, 3000, '2026-05-03 09:00:00'::timestamptz);

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'business', 25000, 7500,
         ('2026-05-' || LPAD((5 + n * 6)::text, 2, '0') || ' 10:00:00')::timestamptz
  FROM generate_series(1, 4) AS n;

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  VALUES (gen_random_uuid(), gen_random_uuid(), p_id, 'corporate', 50000, 15000, '2026-05-20 14:00:00'::timestamptz);

  -- June 2026 — 1 start + 4 business + 2 corporate = ₸210K (best month)
  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  VALUES (gen_random_uuid(), gen_random_uuid(), p_id, 'start', 10000, 3000, '2026-06-01 09:00:00'::timestamptz);

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'business', 25000, 7500,
         ('2026-06-0' || n || ' 10:00:00')::timestamptz
  FROM generate_series(1, 4) AS n;

  INSERT INTO public.transactions (id, customer_id, partner_id, plan, amount, commission_amount, created_at)
  SELECT gen_random_uuid(), gen_random_uuid(), p_id, 'corporate', 50000, 15000,
         ('2026-06-0' || (n + 1) || ' 14:00:00')::timestamptz
  FROM generate_series(1, 2) AS n;

END $$;
