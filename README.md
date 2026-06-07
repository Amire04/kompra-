# KOMPRA — Партнёрский портал «Первый Бит × Kompra»

Демо-концепт для кейс-чемпионата. Показывает, как IT-интегратор (1С-франчайзи) продаёт сервис проверки контрагентов Kompra своим клиентам и зарабатывает 30% комиссию.

> Все данные вымышленные. Оплата — мок.

---

## Быстрый старт (локально)

```bash
# 1. Клонируйте / распакуйте проект
cd KOMPRA

# 2. Установите зависимости
npm install

# 3. Создайте .env (заполните своими ключами Supabase)
cp .env.example .env

# 4. Запустите dev-сервер
npm run dev
```

Откройте http://localhost:5173

---

## Настройка Supabase

### 1. Создайте проект
1. Перейдите на [supabase.com](https://supabase.com) → New project
2. Запомните **Project URL** и **anon key** (Settings → API)

### 2. Выполните SQL

В интерфейсе Supabase: **Database → SQL Editor**

```
-- Сначала schema:
Вставьте содержимое supabase/schema.sql → Run

-- Затем seed:
Вставьте содержимое supabase/seed.sql → Run
```

### 3. Настройте Auth

В Supabase: **Authentication → URL Configuration**
- Site URL: `http://localhost:5173` (для dev) или ваш домен
- Redirect URLs: добавьте `http://localhost:5173/**`

### 4. Заполните .env

```env
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
VITE_ANTHROPIC_API_KEY=sk-ant-...   # опционально, без него — мок
```

---

## Деплой на Vercel

```bash
# Установите Vercel CLI
npm i -g vercel

# Деплой
vercel

# Укажите env vars в Vercel Dashboard → Settings → Environment Variables:
# VITE_SUPABASE_URL
# VITE_SUPABASE_ANON_KEY
# VITE_ANTHROPIC_API_KEY (опционально)
```

Или: **Vercel Dashboard → Import Git Repository** → выберите KOMPRA.

После деплоя добавьте production URL в Supabase Auth → URL Configuration.

---

## Деплой на Netlify

```bash
npm run build
# Загрузите папку dist/ через Netlify Dashboard
# Или: netlify deploy --prod --dir=dist
```

---

## Демо-логины для питча

| Роль | Email | Пароль |
|---|---|---|
| Клиент | demo.customer@kompra.demo | Demo1234! |
| Партнёр (Первый Бит) | demo.partner@kompra.demo | Demo1234! |

**Или:** используйте кнопки **«Войти как клиент»** / **«Войти как партнёр»** на странице `/login` — аккаунты создаются автоматически.

---

## Демо-БИН для проверок

| БИН/ИИН | Компания | Риск | K-Score |
|---|---|---|---|
| 050140001234 | ТОО «Алтын Логистик» | Низкий | 88 |
| 110340005678 | ТОО «Тенгри Агро» | Низкий | 76 |
| 870515300123 | ИП Сериков А.Б. | Средний | 61 |
| 071240009876 | ТОО «СтройМонтаж KZ» | Средний | 48 |
| 230940004321 | ТОО «Каспий Импорт» | Высокий | 31 |
| 190640007654 | ТОО «Орда Трейд» | Высокий | 19 |

---

## Сценарий для питча (полный цикл)

1. Главная страница → блок «Проверка контрагентов»
2. Вводим БИН `190640007654` (Орда Трейд) → видим K-Score 19, флаги риска
3. «Открыть полный отчёт» → регистрация / быстрый вход
4. Выбираем тариф → «Оплатить» (мок) → полный отчёт
5. Kompra Copilot: «Стоит ли заключать договор?»
6. Переходим в кабинет партнёра (`/partner`) → видим комиссию ₸190K+

---

## Стек

- **React 18 + Vite + TypeScript** — фронтенд
- **Tailwind CSS 3** — стили
- **React Router v6** — роутинг
- **Supabase** — Postgres + Auth + RLS
- **Recharts** — графики в кабинете партнёра
- **Anthropic API** — Kompra Copilot (мок-фолбэк без ключа)
- **lucide-react** — иконки
