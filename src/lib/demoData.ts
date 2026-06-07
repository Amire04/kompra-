import type { Counterparty, Transaction, Check, PlanId, RiskLevel } from './types'
import { PARTNER_ID, DEMO_BINS } from './types'

// ════════════════════════════════════════════════════════════════════
// SINGLE SOURCE OF TRUTH for counterparty data.
// This mirrors supabase/seed.sql exactly. Both the Supabase-backed paths
// (via data.ts fallback) AND the 1С demo page (OneCTrigger) read from
// here, so the numbers can never contradict each other.
// ════════════════════════════════════════════════════════════════════
export const DEMO_COUNTERPARTIES: Counterparty[] = [
  {
    bin: '050140001234',
    name: 'ТОО «Алтын Логистик»', type: 'ТОО',
    address: 'г. Алматы, пр. Аль-Фараби, 17', registered_on: '2005-01-15', vat: true,
    k_score: 88, risk_level: 'Низкий',
    oked: '49410', head: 'Ахметов Н.С.', employees: 120, size: 'Средний', media_sentiment: 'positive',
    connections: [], sanctions: [], offshore: false, pep: false,
    flags: [],
    positives: [
      { text: '9+ лет работы на рынке, стабильная история' },
      { text: 'Нет налоговой задолженности' },
      { text: 'Нет активных судебных разбирательств' },
      { text: 'Активный поставщик в системе госзакупок' },
    ],
    sources: [
      { name: 'egov.kz', status: 'ok' }, { name: 'kgd.gov.kz', status: 'ok' },
      { name: 'goszakup.gov.kz', status: 'ok' }, { name: 'sud.gov.kz', status: 'ok' },
    ],
    risk_summary: 'Надёжный контрагент, чистая история. Рекомендация: заключать договор.',
  },
  {
    bin: '110340005678',
    name: 'ТОО «Тенгри Агро»', type: 'ТОО',
    address: 'г. Нур-Султан, ул. Кенесары, 40', registered_on: '2011-03-22', vat: true,
    k_score: 76, risk_level: 'Низкий',
    oked: '01110', head: 'Жумабеков Е.К.', employees: 85, size: 'Малый', media_sentiment: 'neutral',
    connections: [], sanctions: [], offshore: false, pep: false,
    flags: [
      { severity: 'low', text: 'Одно погашенное судебное дело 2021 г. (истец — сама компания)' },
    ],
    positives: [
      { text: 'Нет налоговой задолженности' },
      { text: 'Все судебные дела закрыты' },
      { text: 'Стабильная выручка последние 3 года' },
    ],
    sources: [
      { name: 'kgd.gov.kz', status: 'ok' }, { name: 'sud.gov.kz', status: 'warning' },
      { name: 'goszakup.gov.kz', status: 'ok' },
    ],
    risk_summary: 'Надёжный контрагент, минорные моменты в истории. Рекомендация: заключать договор.',
  },
  {
    bin: '870515300123',
    name: 'ИП Сериков А.Б.', type: 'ИП',
    address: 'г. Шымкент, ул. Байтурсынова, 12', registered_on: '2023-06-01', vat: false,
    k_score: 61, risk_level: 'Средний',
    oked: '47190', head: 'Сериков А.Б.', employees: 0, size: 'Микро', media_sentiment: 'neutral',
    connections: [], sanctions: [], offshore: false, pep: false,
    flags: [
      { severity: 'medium', text: 'Регистрация менее 1 года назад' },
      { severity: 'medium', text: 'Низкие задекларированные обороты' },
      { severity: 'low', text: 'Не является плательщиком НДС' },
    ],
    positives: [
      { text: 'Нет налоговой задолженности' },
      { text: 'Нет судебных разбирательств' },
    ],
    sources: [
      { name: 'egov.kz', status: 'ok' }, { name: 'kgd.gov.kz', status: 'ok' },
      { name: 'sud.gov.kz', status: 'ok' },
    ],
    risk_summary: 'Молодой бизнес, недостаточно данных. Рекомендация: запросить документы, работать по предоплате.',
  },
  {
    bin: '071240009876',
    name: 'ТОО «СтройМонтаж KZ»', type: 'ТОО',
    address: 'г. Алматы, ул. Розыбакиева, 88', registered_on: '2007-12-10', vat: true,
    k_score: 48, risk_level: 'Средний',
    oked: '41200', head: 'Оспанов Р.Т.', employees: 40, size: 'Малый', media_sentiment: 'negative',
    connections: [], sanctions: [], offshore: false, pep: false,
    flags: [
      { severity: 'high', text: 'Налоговая задолженность ~4,2 млн ₸' },
      { severity: 'high', text: '2 активных судебных дела (ответчик)' },
      { severity: 'medium', text: 'Падение выручки 2 года подряд' },
    ],
    positives: [
      { text: '15+ лет на рынке' },
      { text: 'Плательщик НДС' },
    ],
    sources: [
      { name: 'kgd.gov.kz', status: 'error' }, { name: 'sud.gov.kz', status: 'error' },
      { name: 'goszakup.gov.kz', status: 'warning' }, { name: 'aisoip.adilet.gov.kz', status: 'error' },
    ],
    risk_summary: 'Средне-высокий риск, финансовые трудности. Рекомендация: только предоплата + мониторинг.',
  },
  {
    bin: '230940004321',
    name: 'ТОО «Каспий Импорт»', type: 'ТОО',
    address: 'г. Алматы, пр. Достык, 5 (массовый адрес)', registered_on: '2023-09-15', vat: false,
    k_score: 31, risk_level: 'Высокий',
    oked: '46900', head: 'Ким А.В.', employees: 0, size: 'Микро', media_sentiment: 'negative',
    connections: [
      { bin: '190640007654', name: 'ТОО «Орда Трейд»', relation: 'общий учредитель', level: 1 },
    ],
    sanctions: [], offshore: false, pep: false,
    flags: [
      { severity: 'high', text: 'Массовый адрес регистрации (47 компаний)' },
      { severity: 'high', text: '0 официально оформленных сотрудников' },
      { severity: 'high', text: 'Регистрация менее 1 года назад' },
      { severity: 'high', text: 'Скрытая аффилиация с ТОО «Орда Трейд» (общий учредитель Ким А.В.)' },
    ],
    positives: [],
    sources: [
      { name: 'egov.kz', status: 'error' }, { name: 'kgd.gov.kz', status: 'error' },
      { name: 'reestr.nadloc.kz', status: 'error' }, { name: 'qamqor.gov.kz', status: 'error' },
    ],
    risk_summary: 'Множество признаков фиктивной компании. Высокий риск. Рекомендация: не заключать договор.',
  },
  {
    bin: '190640007654',
    name: 'ТОО «Орда Трейд»', type: 'ТОО',
    address: 'г. Алматы, пр. Достык, 5', registered_on: '2019-06-20', vat: false,
    k_score: 19, risk_level: 'Высокий',
    oked: '46900', head: 'Ким А.В.', employees: 0, size: 'Микро', media_sentiment: 'negative',
    connections: [
      { bin: '230940004321', name: 'ТОО «Каспий Импорт»', relation: 'общий учредитель', level: 1 },
    ],
    sanctions: [{ body: 'ООН', list: 'санкционный список' }], offshore: false, pep: false,
    flags: [
      { severity: 'high', text: 'Включён в реестр ненадёжных поставщиков РК' },
      { severity: 'high', text: 'Инициировано производство о банкротстве' },
      { severity: 'high', text: 'Руководитель (Ким А.В.) признан злостным должником' },
      { severity: 'high', text: 'Налоговая задолженность более 18 млн ₸' },
      { severity: 'high', text: 'Скрытая аффилиация с ТОО «Каспий Импорт» (общий учредитель)' },
    ],
    positives: [],
    sources: [
      { name: 'reestr.nadloc.kz', status: 'error' }, { name: 'kgd.gov.kz', status: 'error' },
      { name: 'aisoip.adilet.gov.kz', status: 'error' }, { name: 'sud.gov.kz', status: 'error' },
      { name: 'kfm.gov.kz', status: 'error' },
    ],
    risk_summary: 'Критический риск. Банкротство + реестр ненадёжных. Рекомендация: отказать.',
  },
]

// Human-readable ОКЭД labels (the canonical data stores only the code).
// Used by the 1С demo to show "49.41 — Грузовые перевозки" style strings.
export const OKED_LABELS: Record<string, string> = {
  '49410': '49.41 — Грузовые автоперевозки',
  '01110': '01.11 — Выращивание зерновых культур',
  '47190': '47.19 — Прочая розничная торговля',
  '41200': '41.20 — Строительство зданий',
  '46900': '46.90 — Неспециализированная оптовая торговля',
}

// ════════════════════════════════════════════════════════════════════
// Generated "background" suppliers.
// The 6 canonical companies above are the rich, scripted ones. To make
// the contextual 1С trigger ("X из 100 контрагентов требуют внимания")
// believable, the store's supplier book needs ~100 entries. These are
// deterministically generated (no Math.random — stable across reloads)
// as FULL, valid Counterparty objects so clicking any of them still
// opens a coherent full report — no dead ends.
// ════════════════════════════════════════════════════════════════════
const GEN_A = [
  'Алатау', 'Ертіс', 'Жетісу', 'Тұран', 'Сарыарқа', 'Хан', 'Береке', 'Қазақ',
  'Нұр', 'Іле', 'Көкше', 'Мерей', 'Дала', 'Шыңғыс', 'Атамекен', 'Самұрық',
  'Тараз', 'Арна', 'Қайнар', 'Болашақ',
]
const GEN_B = [
  'Логистик', 'Трейд', 'Строй', 'Агро', 'Импорт', 'Технолоджис', 'Снаб',
  'Маркет', 'Сервис', 'Групп', 'Дистрибьюшн', 'Пром', 'Энерго', 'Финанс',
  'Консалтинг', 'Ритейл',
]
const GEN_HEADS = [
  'Ахметов', 'Оспанов', 'Жұмабеков', 'Нұрланов', 'Сұлтанов', 'Әбдіров',
  'Қасымов', 'Ержанов', 'Бекмұратов', 'Оразбаев', 'Сапаров', 'Мұхамедов',
  'Тілеулин', 'Исаев', 'Дәулетов',
]
const GEN_INITIALS = ['А.Б.', 'Е.К.', 'Н.С.', 'Р.Т.', 'С.М.', 'А.Ж.', 'Д.О.', 'М.Қ.']
const GEN_CITIES = [
  'г. Алматы', 'г. Астана', 'г. Шымкент', 'г. Қарағанды', 'г. Ақтөбе',
  'г. Тараз', 'г. Павлодар', 'г. Өскемен', 'г. Семей', 'г. Атырау',
]
const GEN_OKED = ['49410', '46900', '41200', '01110', '47190']
const GEN_STREETS = ['ул. Абая', 'пр. Назарбаева', 'ул. Сатпаева', 'пр. Республики', 'ул. Жамбыла']

const canonicalNames = new Set(DEMO_COUNTERPARTIES.map(c => c.name))

function genSupplier(i: number): Counterparty {
  const a = GEN_A[i % GEN_A.length]
  let b = GEN_B[(i * 7) % GEN_B.length]
  let name = `ТОО «${a} ${b}»`
  if (canonicalNames.has(name)) { b = GEN_B[(i * 7 + 1) % GEN_B.length]; name = `ТОО «${a} ${b}»` }

  // Risk distribution: ~5 high, ~8 medium, rest low.
  let risk: RiskLevel = 'Низкий'
  if (i % 19 === 4) risk = 'Высокий'
  else if (i % 11 === 1) risk = 'Средний'

  const span = i % 18
  const k_score = risk === 'Высокий' ? 20 + span : risk === 'Средний' ? 45 + span : 75 + span

  const flags: Counterparty['flags'] =
    risk === 'Высокий'
      ? [
          { severity: 'high', text: 'Налоговая задолженность' },
          { severity: 'high', text: 'Активные судебные дела (ответчик)' },
        ]
      : risk === 'Средний'
        ? [{ severity: 'medium', text: 'Снижение задекларированных оборотов' }]
        : []

  const positives: Counterparty['positives'] =
    risk === 'Низкий'
      ? [{ text: 'Нет налоговой задолженности' }, { text: 'Нет активных судебных дел' }]
      : risk === 'Средний'
        ? [{ text: 'Нет налоговой задолженности' }]
        : []

  const year = risk === 'Высокий' ? 2023 : 2008 + (i % 14)
  const month = String((i % 12) + 1).padStart(2, '0')
  const day = String((i % 27) + 1).padStart(2, '0')

  return {
    bin: String(770000000000 + i * 13),
    name,
    type: 'ТОО',
    address: `${GEN_CITIES[i % GEN_CITIES.length]}, ${GEN_STREETS[i % GEN_STREETS.length]}, ${10 + (i % 80)}`,
    registered_on: `${year}-${month}-${day}`,
    vat: risk === 'Низкий',
    k_score,
    risk_level: risk,
    oked: GEN_OKED[i % GEN_OKED.length],
    head: `${GEN_HEADS[i % GEN_HEADS.length]} ${GEN_INITIALS[i % GEN_INITIALS.length]}`,
    employees: risk === 'Высокий' ? (i % 4) : risk === 'Средний' ? 8 + (i % 30) : 40 + (i % 180),
    size: risk === 'Низкий' ? 'Средний' : risk === 'Средний' ? 'Малый' : 'Микро',
    media_sentiment: risk === 'Высокий' ? 'negative' : risk === 'Средний' ? 'neutral' : 'positive',
    connections: [],
    sanctions: [],
    offshore: false,
    pep: false,
    flags,
    positives,
    sources: [
      { name: 'kgd.gov.kz', status: risk === 'Низкий' ? 'ok' : 'warning' },
      { name: 'sud.gov.kz', status: risk === 'Высокий' ? 'error' : 'ok' },
      { name: 'egov.kz', status: 'ok' },
    ],
    risk_summary:
      risk === 'Высокий'
        ? 'Выявлены существенные факторы риска. Рекомендация: проверить документы / отказать.'
        : risk === 'Средний'
          ? 'Есть моменты, требующие внимания. Рекомендация: запросить документы.'
          : 'Существенных факторов риска не выявлено. Рекомендация: можно работать.',
  }
}

const GENERATED_SUPPLIERS: Counterparty[] = Array.from({ length: 94 }, (_, i) => genSupplier(i))

// Full supplier book = scripted canonical companies first, then background.
export const ALL_COUNTERPARTIES: Counterparty[] = [...DEMO_COUNTERPARTIES, ...GENERATED_SUPPLIERS]

export function getCounterparty(bin: string): Counterparty | null {
  return ALL_COUNTERPARTIES.find(c => c.bin === bin) ?? null
}

export interface SupplierStats {
  total: number
  high: number
  medium: number
  low: number
  flagged: number
}

export function getSupplierStats(): SupplierStats {
  const high = ALL_COUNTERPARTIES.filter(c => c.risk_level === 'Высокий').length
  const medium = ALL_COUNTERPARTIES.filter(c => c.risk_level === 'Средний').length
  const flagged = ALL_COUNTERPARTIES.filter(c => c.flags.length > 0).length
  return { total: ALL_COUNTERPARTIES.length, high, medium, low: ALL_COUNTERPARTIES.length - high - medium, flagged }
}

// Deterministic "last checked" date for the registry (June 2026 window).
export function lastCheckedLabel(bin: string): string {
  const day = String(1 + (Number(bin.slice(-2)) % 7)).padStart(2, '0')
  return `${day}.06.2026`
}

// ════════════════════════════════════════════════════════════════════
// Seeded partner history (mirrors the transaction generator in seed.sql).
// Jan–Jun 2026, monthly billing. Each transaction has a unique customer
// so the partner dashboard shows a realistic client list.
// ════════════════════════════════════════════════════════════════════
const PLAN_AMOUNTS: Record<Exclude<PlanId, 'trial'>, number> = {
  start: 10000,
  business: 25000,
  corporate: 50000,
}

let seedSeq = 0
function mkMonth(month: string, starts: number, business: number, corporate: number): Transaction[] {
  const out: Transaction[] = []
  let day = 3
  const push = (plan: Exclude<PlanId, 'trial'>) => {
    const amount = PLAN_AMOUNTS[plan]
    const i = seedSeq++
    out.push({
      id: `demo-tx-${i}`,
      customer_id: `demo-cust-${i}`,
      partner_id: PARTNER_ID,
      plan,
      amount,
      commission_amount: Math.round(amount * 0.30),
      created_at: `2026-${month}-${String(day).padStart(2, '0')}T10:00:00.000Z`,
    })
    day += 3
  }
  for (let k = 0; k < starts; k++) push('start')
  for (let k = 0; k < business; k++) push('business')
  for (let k = 0; k < corporate; k++) push('corporate')
  return out
}

const SEEDED_TRANSACTIONS: Transaction[] = [
  ...mkMonth('01', 4, 2, 0),
  ...mkMonth('02', 3, 3, 0),
  ...mkMonth('03', 2, 4, 0),
  ...mkMonth('04', 2, 3, 1),
  ...mkMonth('05', 1, 4, 1),
  ...mkMonth('06', 1, 4, 2),
]

// Seeded checks for the current month, so the "Проверок за месяц" KPI is
// derived from a real (local) checks table rather than a hardcoded number.
const SEEDED_CHECKS: Check[] = (() => {
  const out: Check[] = []
  const kinds: Check['kind'][] = ['free', 'free', 'free', 'full', 'trial']
  for (let i = 0; i < 74; i++) {
    const bin = DEMO_BINS[i % DEMO_BINS.length].bin
    const day = (i % 27) + 1
    out.push({
      id: `demo-chk-${i}`,
      customer_id: `demo-seedcust-${i}`,
      partner_id: PARTNER_ID,
      counterparty_bin: bin,
      kind: kinds[i % kinds.length],
      created_at: `2026-06-${String(day).padStart(2, '0')}T09:00:00.000Z`,
    })
  }
  return out
})()

// ──────────────────────────────────────────────────────────────────
// Mutable session store — records created during the live demo are
// appended here so the loop visibly moves the needle (a subscription
// shows up on the partner dashboard, a check shows up in the customer
// cabinet) without any backend.
// ──────────────────────────────────────────────────────────────────
const sessionTransactions: Transaction[] = []
const sessionChecks: Check[] = []

export function addTransaction(tx: Omit<Transaction, 'id' | 'created_at'> & { id?: string; created_at?: string }): void {
  sessionTransactions.push({
    id: tx.id ?? `live-tx-${sessionTransactions.length}`,
    created_at: tx.created_at ?? new Date().toISOString(),
    customer_id: tx.customer_id ?? null,
    partner_id: tx.partner_id ?? null,
    plan: tx.plan,
    amount: tx.amount,
    commission_amount: tx.commission_amount,
  })
}

export function addCheck(chk: Omit<Check, 'id' | 'created_at'> & { id?: string; created_at?: string }): void {
  sessionChecks.push({
    id: chk.id ?? `live-chk-${sessionChecks.length}`,
    created_at: chk.created_at ?? new Date().toISOString(),
    customer_id: chk.customer_id ?? null,
    partner_id: chk.partner_id ?? null,
    counterparty_bin: chk.counterparty_bin,
    kind: chk.kind,
  })
}

export function getPartnerTransactions(partnerId: string): Transaction[] {
  return [...SEEDED_TRANSACTIONS, ...sessionTransactions]
    .filter(t => t.partner_id === partnerId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
}

export function getPartnerChecks(partnerId: string): Check[] {
  return [...SEEDED_CHECKS, ...sessionChecks].filter(c => c.partner_id === partnerId)
}

export function getCustomerChecks(customerId: string): Check[] {
  return sessionChecks
    .filter(c => c.customer_id === customerId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map(c => ({ ...c, counterparties: getCounterparty(c.counterparty_bin) ?? undefined }))
}

export function getCustomerTransactions(customerId: string): Transaction[] {
  return sessionTransactions
    .filter(t => t.customer_id === customerId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
}
