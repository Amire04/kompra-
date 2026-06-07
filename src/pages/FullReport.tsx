import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  CheckCircle, XCircle, AlertTriangle, Shield, Building2,
  MapPin, Calendar, CreditCard, ArrowLeft, Loader2,
  ChevronDown, Code2, GitBranch, FileText, User, Briefcase, Users,
  Newspaper, Globe, Award,
} from 'lucide-react'
import { fetchCounterparty } from '../lib/data'
import type { Counterparty, Flag } from '../lib/types'
import { KOMPRA_SOURCES } from '../lib/types'
import KompraCopilot from '../components/copilot/KompraCopilot'
import ConnectionGraph from '../components/report/ConnectionGraph'

// ── helpers ───────────────────────────────────────────────────────
function KScoreRing({ score }: { score: number }) {
  const r = 60; const circ = 2 * Math.PI * r
  const color = score >= 75 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626'
  return (
    <svg width="148" height="148" viewBox="0 0 148 148">
      <circle cx="74" cy="74" r={r} fill="none" stroke="#e5e7eb" strokeWidth="12" />
      <circle cx="74" cy="74" r={r} fill="none" stroke={color} strokeWidth="12"
        strokeDasharray={`${(score / 100) * 2 * Math.PI * r} ${2 * Math.PI * r}`}
        strokeLinecap="round" transform="rotate(-90 74 74)"
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
      <text x="74" y="68" textAnchor="middle" fontSize="32" fontWeight="800" fill={color}>{score}</text>
      <text x="74" y="86" textAnchor="middle" fontSize="11" fill="#9ca3af" fontWeight="500">K-SCORE</text>
    </svg>
  )
}

function FlagRow({ flag }: { flag: Flag }) {
  const cfg = {
    high: { icon: <XCircle size={16} className="text-red-500 shrink-0 mt-0.5" />, cls: 'border-red-100 bg-red-50' },
    medium: { icon: <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />, cls: 'border-amber-100 bg-amber-50' },
    low: { icon: <AlertTriangle size={16} className="text-yellow-400 shrink-0 mt-0.5" />, cls: 'border-yellow-100 bg-yellow-50' },
  }[flag.severity]
  return (
    <div className={`flex items-start gap-2.5 p-3 border rounded-lg text-sm ${cfg.cls}`}>
      {cfg.icon}<span className="text-gray-800">{flag.text}</span>
    </div>
  )
}

function Accordion({ title, icon: Icon, children, defaultOpen = false }: {
  title: string; icon: React.ElementType; children: React.ReactNode; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon size={15} className="text-gray-500" />
          <span className="text-sm font-semibold text-gray-700">{title}</span>
        </div>
        <ChevronDown size={15} className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="p-4 space-y-3">{children}</div>}
    </div>
  )
}

function SentimentBadge({ s }: { s?: string }) {
  if (!s) return null
  const cfg: Record<string, string> = {
    positive: 'bg-green-100 text-green-700',
    neutral: 'bg-gray-100 text-gray-600',
    negative: 'bg-red-100 text-red-700',
  }
  const label: Record<string, string> = { positive: 'Позитивный', neutral: 'Нейтральный', negative: 'Негативный' }
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg[s] ?? cfg.neutral}`}>{label[s] ?? s}</span>
}

// Build JSON for API tab
function buildApiJson(cp: Counterparty) {
  return JSON.stringify({
    bin: cp.bin,
    name: cp.name,
    type: cp.type,
    k_score: cp.k_score,
    risk_level: cp.risk_level === 'Низкий' ? 'low' : cp.risk_level === 'Средний' ? 'medium' : 'high',
    response_time_ms: 1840 + Math.floor(cp.k_score * 8),
    registration: {
      date: cp.registered_on,
      head: cp.head ?? null,
      oked: cp.oked ?? null,
      employees: cp.employees ?? 0,
      size: cp.size ?? null,
      address: cp.address ?? null,
      vat: cp.vat,
    },
    risk_flags: cp.flags.map(f => ({ severity: f.severity, text: f.text })),
    positives: cp.positives.map(p => p.text),
    court_cases: {
      total: cp.flags.filter(f => f.text.toLowerCase().includes('суд')).length,
      active: cp.risk_level === 'Высокий' ? 2 : cp.risk_level === 'Средний' ? 1 : 0,
      as_defendant: cp.flags.filter(f => f.text.toLowerCase().includes('ответч')).length,
    },
    connections: cp.connections ?? [],
    sanctions: cp.sanctions ?? [],
    media_sentiment: cp.media_sentiment ?? 'neutral',
    sources_checked: cp.sources.length,
    _meta: {
      provider: 'Kompra API v2',
      sources: 'egov.kz, kgd.gov.kz, sud.gov.kz, +150 more',
      cached_at: new Date().toISOString(),
    },
  }, null, 2)
}

function syntaxHighlight(json: string) {
  return json.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    match => {
      let cls = 'text-blue-300'
      if (/^"/.test(match)) {
        cls = /:$/.test(match) ? 'text-yellow-300' : 'text-green-300'
      } else if (/true|false/.test(match)) cls = 'text-red-300'
      else if (/null/.test(match)) cls = 'text-gray-400'
      return `<span class="${cls}">${match}</span>`
    }
  )
}

// ── component ─────────────────────────────────────────────────────
type Tab = 'overview' | 'details' | 'connections' | 'api'

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Обзор', icon: Shield },
  { id: 'details', label: 'Детали', icon: FileText },
  { id: 'connections', label: 'Связи', icon: GitBranch },
  { id: 'api', label: 'API / JSON', icon: Code2 },
]

export default function FullReport() {
  const { bin } = useParams<{ bin: string }>()
  const navigate = useNavigate()
  const [cp, setCp] = useState<Counterparty | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Tab>('overview')

  useEffect(() => {
    if (!bin) { setLoading(false); return }
    fetchCounterparty(bin)
      .then(data => {
        if (!data) { setError('Отчёт не найден') }
        else setCp(data)
      })
      .catch(() => setError('Не удалось загрузить отчёт'))
      .finally(() => setLoading(false))
  }, [bin])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 size={28} className="animate-spin text-red-700" />
    </div>
  )
  if (error || !cp) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <p className="text-gray-500">{error}</p>
      <Link to="/" className="text-red-700 hover:underline text-sm">На главную</Link>
    </div>
  )

  const riskColor = cp.risk_level === 'Низкий' ? 'text-green-700 bg-green-100' :
    cp.risk_level === 'Средний' ? 'text-amber-700 bg-amber-100' : 'text-red-700 bg-red-100'
  const hasConnections = (cp.connections?.length ?? 0) > 0

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <div className="bg-red-700 text-white font-bold text-xs px-1.5 py-0.5 rounded">1С</div>
            <span>Первый Бит</span><span className="text-gray-300">×</span>
            <Shield size={13} className="text-red-700" /><span>Kompra</span>
          </div>
          <span className="ml-auto text-xs text-gray-400">Полный отчёт · {new Date().toLocaleDateString('ru-RU')}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Company header */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-5 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                <Building2 size={22} className="text-gray-500" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{cp.bin}</span>
                  <span className="text-xs text-gray-400">{cp.type}</span>
                  {cp.vat && <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded">НДС</span>}
                  {cp.oked && <span className="text-xs text-gray-500">ОКЭД {cp.oked}</span>}
                </div>
                <h1 className="text-xl font-bold text-gray-900">{cp.name}</h1>
                {cp.head && (
                  <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
                    <User size={12} />{cp.head}
                    {cp.employees !== undefined && (
                      <span className="ml-2 flex items-center gap-1"><Users size={12} /> {cp.employees} сотр.</span>
                    )}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`px-3 py-1.5 text-sm font-bold rounded-full ${riskColor}`}>
                {cp.risk_level} риск
              </span>
              {hasConnections && (
                <span className="text-xs text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                  ⚠ Аффилированность выявлена
                </span>
              )}
            </div>
          </div>
          {/* Meta row */}
          <div className="mt-3 flex flex-wrap gap-4">
            {cp.address && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <MapPin size={12} />{cp.address}
              </div>
            )}
            {cp.registered_on && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Calendar size={12} />Рег.: {new Date(cp.registered_on).toLocaleDateString('ru-RU', { year: 'numeric', month: 'long' })}
              </div>
            )}
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <CreditCard size={12} />{cp.vat ? 'Плательщик НДС' : 'Не плательщик НДС'}
            </div>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 mb-5 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors flex-1 justify-center ${
                tab === t.id ? 'bg-red-700 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <t.icon size={14} />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Tab content + copilot */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">

            {/* ── ОБЗОР ── */}
            {tab === 'overview' && (
              <>
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <KScoreRing score={cp.k_score} />
                    <div className="flex-1">
                      <h2 className="text-base font-bold text-gray-900 mb-2">Итоговое заключение</h2>
                      <p className="text-gray-700 leading-relaxed text-sm">{cp.risk_summary}</p>
                    </div>
                  </div>
                </div>

                {/* Quick stats */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Факторов риска', value: cp.flags.length, color: cp.flags.length > 0 ? 'text-red-700' : 'text-green-700' },
                    { label: 'Аффилированных', value: cp.connections?.length ?? 0, color: hasConnections ? 'text-red-700' : 'text-green-700' },
                    { label: 'Источников', value: cp.sources.length || 21, color: 'text-blue-700' },
                  ].map(s => (
                    <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
                      <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
                      <p className="text-xs text-gray-500 mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Sources chips */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <h2 className="text-sm font-bold text-gray-900 mb-3">Источники проверки</h2>
                  <div className="flex flex-wrap gap-1.5">
                    {KOMPRA_SOURCES.map(s => {
                      const found = cp.sources.find(src => src.name.toLowerCase().includes(s.split('.')[0]))
                      const status = found?.status ?? 'ok'
                      return (
                        <span key={s} className={`text-xs px-2.5 py-1 rounded-full font-mono font-medium border ${
                          status === 'error' ? 'bg-red-50 border-red-200 text-red-700' :
                          status === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-700' :
                          'bg-gray-50 border-gray-200 text-gray-600'
                        }`}>
                          {s}
                        </span>
                      )
                    })}
                  </div>
                  <p className="text-xs text-gray-400 mt-3 border-t border-gray-100 pt-3">
                    Данные из официальных государственных источников; за достоверность отвечает соответствующий госорган; обновляются одновременно с госисточниками.
                  </p>
                </div>
              </>
            )}

            {/* ── ДЕТАЛИ ── */}
            {tab === 'details' && (
              <div className="space-y-3">
                <Accordion title="Регистрационные данные" icon={Building2} defaultOpen>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    {[
                      { label: 'Полное наименование', value: cp.name },
                      { label: 'БИН/ИИН', value: cp.bin },
                      { label: 'Организационная форма', value: cp.type },
                      { label: 'ОКЭД', value: cp.oked ?? '—' },
                      { label: 'Руководитель', value: cp.head ?? '—' },
                      { label: 'Сотрудников', value: cp.employees !== undefined ? String(cp.employees) : '—' },
                      { label: 'Размерность', value: cp.size ?? '—' },
                      { label: 'Дата регистрации', value: cp.registered_on ? new Date(cp.registered_on).toLocaleDateString('ru-RU') : '—' },
                      { label: 'Плательщик НДС', value: cp.vat ? 'Да' : 'Нет' },
                      { label: 'Юр. адрес', value: cp.address ?? '—' },
                    ].map(r => (
                      <div key={r.label}>
                        <p className="text-xs text-gray-400">{r.label}</p>
                        <p className="font-medium text-gray-900">{r.value}</p>
                      </div>
                    ))}
                  </div>
                </Accordion>

                <Accordion title="Факторы риска" icon={AlertTriangle}>
                  {cp.flags.length === 0 ? (
                    <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
                      <CheckCircle size={15} /> Существенных факторов риска не выявлено
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {cp.flags.map((f, i) => <FlagRow key={i} flag={f} />)}
                    </div>
                  )}
                </Accordion>

                <Accordion title="Позитивные факторы" icon={CheckCircle}>
                  {cp.positives.length === 0 ? (
                    <p className="text-sm text-gray-500">Позитивных факторов не зафиксировано</p>
                  ) : (
                    <div className="space-y-2">
                      {cp.positives.map((p, i) => (
                        <div key={i} className="flex items-start gap-2.5 p-3 bg-green-50 border border-green-100 rounded-lg text-sm">
                          <CheckCircle size={15} className="text-green-500 shrink-0 mt-0.5" />
                          <span className="text-gray-800">{p.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </Accordion>

                <Accordion title="Налоги и задолженности" icon={CreditCard}>
                  {cp.flags.some(f => f.text.toLowerCase().includes('налог')) ? (
                    <div className="space-y-2">
                      {cp.flags.filter(f => f.text.toLowerCase().includes('налог')).map((f, i) => (
                        <FlagRow key={i} flag={f} />
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
                      <CheckCircle size={14} /> Налоговой задолженности не выявлено
                    </div>
                  )}
                </Accordion>

                <Accordion title="Судебные дела" icon={FileText}>
                  {cp.flags.some(f => f.text.toLowerCase().includes('суд')) ? (
                    <div className="space-y-2">
                      {cp.flags.filter(f => f.text.toLowerCase().includes('суд')).map((f, i) => (
                        <FlagRow key={i} flag={f} />
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
                      <CheckCircle size={14} /> Активных судебных дел не обнаружено
                    </div>
                  )}
                </Accordion>

                <Accordion title="Госконтракты и закупки" icon={Briefcase}>
                  {cp.positives.some(p => p.text.toLowerCase().includes('закупк')) ? (
                    <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
                      <CheckCircle size={14} /> Участвует в государственных закупках (goszakup.gov.kz)
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Информация о госконтрактах не найдена или компания не участвует в закупках</p>
                  )}
                </Accordion>

                <Accordion title="СМИ и упоминания" icon={Newspaper}>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-700">Тональность упоминаний</p>
                    <SentimentBadge s={cp.media_sentiment} />
                  </div>
                  {cp.media_sentiment === 'negative' && (
                    <div className="mt-2 p-3 bg-red-50 border border-red-100 rounded-lg text-xs text-red-700">
                      Обнаружены негативные упоминания в СМИ. Возможны публикации о судебных взысканиях или нарушениях.
                    </div>
                  )}
                </Accordion>

                <Accordion title="Санкции / Офшоры / ПДЛ" icon={Globe}>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm py-2 border-b border-gray-100">
                      <span className="text-gray-600">Санкционные списки</span>
                      {(cp.sanctions?.length ?? 0) > 0 ? (
                        <span className="text-red-700 font-semibold flex items-center gap-1">
                          <XCircle size={13} /> {cp.sanctions!.map(s => s.body).join(', ')}
                        </span>
                      ) : (
                        <span className="text-green-600 flex items-center gap-1"><CheckCircle size={13} /> Чисто</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-sm py-2 border-b border-gray-100">
                      <span className="text-gray-600">Офшорные связи (785K+ компаний)</span>
                      <span className={`flex items-center gap-1 ${cp.offshore ? 'text-red-700 font-semibold' : 'text-green-600'}`}>
                        {cp.offshore ? <><XCircle size={13} /> Обнаружено</> : <><CheckCircle size={13} /> Чисто</>}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm py-2">
                      <span className="text-gray-600">ПДЛ/ИПДЛ</span>
                      <span className={`flex items-center gap-1 ${cp.pep ? 'text-amber-700 font-semibold' : 'text-green-600'}`}>
                        {cp.pep ? <><AlertTriangle size={13} /> Выявлено</> : <><CheckCircle size={13} /> Нет</>}
                      </span>
                    </div>
                  </div>
                </Accordion>

                <Accordion title="Учредители" icon={Users}>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                      {cp.head?.charAt(0) ?? '?'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{cp.head ?? 'Информация не указана'}</p>
                      <p className="text-xs text-gray-400">Учредитель / Руководитель</p>
                    </div>
                  </div>
                </Accordion>

                <Accordion title="ДФО (Депозитарий фин. отчётности)" icon={Award}>
                  <p className="text-sm text-gray-500">
                    {cp.vat
                      ? 'Финансовая отчётность доступна в ДФО (opi.dfo.kz). Компания является плательщиком НДС.'
                      : 'Финансовая отчётность в ДФО не обнаружена или компания не обязана её публиковать.'}
                  </p>
                </Accordion>
              </div>
            )}

            {/* ── СВЯЗИ ── */}
            {tab === 'connections' && (
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <GitBranch size={16} className="text-red-700" />
                  Схема связей и аффилированность
                </h2>
                <ConnectionGraph
                  bin={cp.bin}
                  name={cp.name}
                  connections={cp.connections ?? []}
                  kScore={cp.k_score}
                />
              </div>
            )}

            {/* ── API ── */}
            {tab === 'api' && (
              <div className="space-y-4">
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-base font-bold text-gray-900">Kompra API — пример ответа</h2>
                      <p className="text-sm text-gray-500 mt-0.5">GET /api/v2/entity/{cp.bin}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                      <span className="text-xs text-gray-500 font-medium">~{((1840 + cp.k_score * 8) / 1000).toFixed(2)} сек</span>
                    </div>
                  </div>
                  <div className="bg-gray-900 rounded-xl overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700">
                      <span className="text-xs text-gray-400 font-mono">application/json</span>
                      <span className="text-xs text-green-400">200 OK</span>
                    </div>
                    <div
                      className="p-4 text-xs font-mono leading-relaxed overflow-x-auto max-h-96 overflow-y-auto"
                      dangerouslySetInnerHTML={{ __html: syntaxHighlight(buildApiJson(cp)) }}
                    />
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-bold text-gray-900 mb-3">Возможности интеграции</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { title: 'Интеграция с 1С и Битрикс', desc: 'Готовые модули, подключение за 1 рабочий день' },
                      { title: 'JSON API 15–30 сек', desc: 'Риск-оценка в реальном времени для любой системы' },
                      { title: 'Автозаполнение реквизитов', desc: 'Заполнение карточки контрагента из одного запроса' },
                      { title: 'Ежедневный мониторинг', desc: 'Webhook-уведомления при изменении статуса' },
                    ].map(f => (
                      <div key={f.title} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <CheckCircle size={14} className="text-green-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{f.title}</p>
                          <p className="text-xs text-gray-500">{f.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-xs text-blue-700">
                      <strong>Документация:</strong> Открытая онлайн-документация · REST JSON API · Webhook-уведомления · SDK для 1С · Примеры интеграций
                    </p>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Right: Copilot (sticky) */}
          <div className="lg:col-span-1 h-fit sticky top-20">
            <KompraCopilot counterparty={cp} />
          </div>
        </div>
      </div>
    </div>
  )
}
