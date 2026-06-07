# KOMPRA — Партнёрский портал «Первый Бит × Kompra»

Демо-концепт для кейс-чемпионата: IT-интегратор (1С-франчайзи «Первый Бит»)
продаёт сервис проверки контрагентов Kompra своим клиентам и получает 30%
recurring-комиссию. Все данные вымышленные, оплата — мок.

## Project type
Single-page web app (SPA). **React 18 + Vite 5 + TypeScript**, сборка через Vite.
НЕ статичный vanilla-проект.

## Стек
- **React 18 + React Router v6** — UI и роутинг (`src/App.tsx`)
- **Vite 5 + TypeScript** — сборка и типы
- **Tailwind CSS 3** — стили (utility-классы прямо в JSX; токенов/`style.css` нет)
- **Supabase** (`@supabase/supabase-js`) — Postgres + Auth + RLS
- **Recharts** — графики в кабинете партнёра
- **Anthropic API** — Kompra Copilot (с мок-фолбэком без ключа)
- **lucide-react** — иконки

## npm-скрипты
- `npm run dev` — dev-сервер Vite (http://localhost:5173)
- `npm run build` — `tsc && vite build` (проверка типов + прод-сборка в `dist/`)
- `npm run preview` — просмотр готовой сборки

## Структура
```
KOMPRA/
├── index.html              # точка входа Vite
├── src/
│   ├── main.tsx            # bootstrap
│   ├── App.tsx             # роуты (/, /proverka, /otchet/:bin, /partner, /1c-demo …)
│   ├── context/AuthContext.tsx   # auth (Supabase + демо-фолбэк)
│   ├── lib/
│   │   ├── types.ts        # доменные типы + константы (PARTNER_ID, DEMO_BINS)
│   │   ├── supabase.ts     # клиент Supabase
│   │   ├── demo.ts         # DEMO_MODE + демо-личности
│   │   ├── demoData.ts     # ЕДИНЫЙ источник данных (зеркало supabase/seed.sql)
│   │   ├── data.ts         # слой доступа: Supabase с фолбэком на demoData
│   │   └── anthropic.ts    # Kompra Copilot (+ мок)
│   ├── components/         # widget/, auth/, report/, copilot/, layout/
│   └── pages/              # Home, CounterpartyCheck, FullReport, Login,
│                           # OneCTrigger, dashboard/{Customer,Partner}
├── supabase/
│   ├── schema.sql          # таблицы + RLS + триггер профиля
│   └── seed.sql            # контрагенты + 6 мес. транзакций
└── .env (gitignored)       # VITE_SUPABASE_URL / _ANON_KEY / VITE_ANTHROPIC_API_KEY
```

## Conventions
- TypeScript строгий; компоненты — функциональные, hooks.
- Стили только Tailwind-классами в JSX (никаких CSS-файлов/токенов).
- Доступ к данным — **только через `src/lib/data.ts`**, не дёргать `supabase`
  напрямую из компонентов (иначе ломается демо-фолбэк).
- Тексты UI — на русском.

## Key decisions
- **Демо-режим (zero-dependency).** Если env не задан или содержит плейсхолдеры
  (`your-project`/`your-anon-key`), `DEMO_MODE` включается и приложение работает
  целиком на локальном датасете `src/lib/demoData.ts` (контрагенты, транзакции,
  проверки, auth — в памяти). Даже при настроенном Supabase упавший запрос
  откатывается на локальные данные — чтобы живой питч не падал в белый экран.
- **Единый источник данных о контрагентах.** `src/lib/demoData.ts` зеркалит
  `supabase/seed.sql`. И Supabase-пути, и страница 1С-демо (`OneCTrigger`)
  читают оттуда — числа (K-Score, руководитель, флаги) не могут расходиться.
- **Воронка.** 1С-демо (`/1c-demo`) ведёт в воронку через `/proverka?bin=…`
  (тизер → авторизация → пейволл → транзакция → комиссия в кабинете партнёра).
- **Auth.** Quick-login создаёт демо-аккаунты. В Supabase ОБЯЗАТЕЛЬНО выключить
  «Confirm email», иначе вход после регистрации не сработает (см. README).
- **Оплата — мок.** `PricingModal` пишет транзакцию (комиссия 30%); реального
  списания нет.
