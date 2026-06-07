import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle, CheckCircle, Shield, Loader2, ChevronDown,
  X, FileText, Building2, Calendar, Hash, User, Briefcase,
  Users, MapPin, ExternalLink, ArrowLeft
} from 'lucide-react'
import { DEMO_COUNTERPARTIES, OKED_LABELS } from '../lib/demoData'
import SupplierRegistry from '../components/onec/SupplierRegistry'

interface DemoCompany {
  bin: string
  label: string
  risk: 'Низкий' | 'Средний' | 'Высокий'
  score: number
  head: string
  oked: string
  employees: number
  address: string
  flags: string[]
  connections?: string
}

// Derived from the single source of truth (demoData) so the 1С demo can
// never contradict the teaser / full report (same scores, directors, flags).
const COMPANIES: DemoCompany[] = DEMO_COUNTERPARTIES.map(cp => ({
  bin: cp.bin,
  label: cp.name,
  risk: cp.risk_level,
  score: cp.k_score,
  head: cp.head ?? '—',
  oked: OKED_LABELS[cp.oked ?? ''] ?? cp.oked ?? '—',
  employees: cp.employees ?? 0,
  address: cp.address ?? '—',
  flags: cp.flags.map(f => f.text),
  connections: cp.connections && cp.connections.length > 0
    ? `${cp.connections[0].name} (${cp.connections[0].relation})`
    : undefined,
}))

function riskColor(risk: string) {
  if (risk === 'Низкий') return { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200', dot: 'bg-green-500' }
  if (risk === 'Средний') return { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200', dot: 'bg-yellow-500' }
  return { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200', dot: 'bg-red-500' }
}

function scoreColor(score: number) {
  if (score >= 75) return '#16a34a'
  if (score >= 50) return '#d97706'
  return '#dc2626'
}

function KScoreMini({ score }: { score: number }) {
  const color = scoreColor(score)
  const r = 18
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  return (
    <svg width="44" height="44" viewBox="0 0 44 44">
      <circle cx="22" cy="22" r={r} fill="none" stroke="#e5e7eb" strokeWidth="4" />
      <circle cx="22" cy="22" r={r} fill="none" stroke={color} strokeWidth="4"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        transform="rotate(-90 22 22)" style={{ transition: 'stroke-dasharray 0.8s ease' }}
      />
      <text x="22" y="26" textAnchor="middle" fontSize="11" fontWeight="800" fill={color}>{score}</text>
    </svg>
  )
}

type CheckState = 'idle' | 'loading' | 'done'

export default function OneCTrigger() {
  const navigate = useNavigate()
  const [view, setView] = useState<'registry' | 'contract'>('registry')
  const [selected, setSelected] = useState<DemoCompany | null>(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [checkState, setCheckState] = useState<CheckState>('idle')
  const [filled, setFilled] = useState(false)
  const [filling, setFilling] = useState(false)
  const [showWarning, setShowWarning] = useState(false)
  const [signDone, setSignDone] = useState(false)
  const [docNum] = useState(() => `КП-2026-${String(Math.floor(Math.random() * 900) + 100).padStart(4, '0')}`)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function selectCompany(c: DemoCompany) {
    setSelected(c)
    setDropdownOpen(false)
    setCheckState('loading')
    setFilled(false)
    setFilling(false)
    setSignDone(false)
    setTimeout(() => setCheckState('done'), 2800)
  }

  function handleFillFromKompra() {
    setFilling(true)
    setTimeout(() => {
      setFilled(true)
      setFilling(false)
    }, 1200)
  }

  function handleSign() {
    if (!selected) return
    if (selected.risk === 'Высокий') {
      setShowWarning(true)
    } else {
      setSignDone(true)
    }
  }

  function forceSign() {
    setShowWarning(false)
    setSignDone(true)
  }

  const rc = selected ? riskColor(selected.risk) : null

  return (
    <div className="bg-gray-100 min-h-screen">

      {/* Page header - explaining the demo */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <Link to="/" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 transition-colors">
            <ArrowLeft size={14} />
            На главную
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <div className="bg-red-700 text-white font-bold text-xs px-1.5 py-0.5 rounded">1С</div>
              <span className="text-sm font-semibold text-gray-700">Демо: Контекстный триггер Kompra в 1С:Предприятие</span>
              <span className="text-xs bg-amber-100 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-medium">Симуляция</span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">Выберите контрагента, чтобы увидеть автоматическую проверку Kompra</p>
          </div>
          <Link
            to="/proverka"
            className="hidden sm:flex items-center gap-1 text-xs text-red-700 hover:underline font-medium"
          >
            Попробовать реальную проверку
            <ExternalLink size={11} />
          </Link>
        </div>
      </div>

      {/* 1С-style window */}
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* View toggle: registry (contextual trigger) vs single-contract form */}
        <div className="flex gap-1 mb-5 bg-white border border-gray-200 rounded-xl p-1 shadow-sm w-full sm:w-fit">
          <button
            onClick={() => setView('registry')}
            className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-lg transition-colors ${view === 'registry' ? 'bg-red-700 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            Реестр контрагентов
          </button>
          <button
            onClick={() => setView('contract')}
            className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-lg transition-colors ${view === 'contract' ? 'bg-red-700 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            Создание договора
          </button>
        </div>

        {view === 'registry' && <SupplierRegistry />}

        {view === 'contract' && (
        <>
        <div className="bg-white rounded-xl shadow-xl border border-gray-300 overflow-hidden">

          {/* 1С Title bar */}
          <div className="bg-[#1e3a5f] px-4 py-2 flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            <span className="text-white/80 text-xs font-medium">1С:Предприятие 8.3 — [Договор купли-продажи: {docNum}]</span>
          </div>

          {/* 1С toolbar */}
          <div className="bg-[#f0f0f0] border-b border-gray-300 px-3 py-1.5 flex items-center gap-1 flex-wrap">
            {['Записать', 'Провести', 'Провести и закрыть', 'Создать на основании ▾', 'Печать ▾', 'Ещё ▾'].map(btn => (
              <button
                key={btn}
                className="px-3 py-1 text-xs bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-700 font-medium shadow-sm"
              >
                {btn}
              </button>
            ))}
            <div className="flex-1" />
            <span className="text-xs text-gray-400 font-mono">Компания: ТОО «Первый Бит Казахстан»</span>
          </div>

          <div className="flex divide-x divide-gray-200">

            {/* Main form */}
            <div className="flex-1 p-6 space-y-5">

              {/* Document header */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <FileText size={18} className="text-[#1e3a5f]" />
                  <h2 className="text-lg font-bold text-gray-900">Договор купли-продажи</h2>
                  <span className="text-sm text-gray-400 font-mono">№ {docNum}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1 font-medium">Организация</label>
                    <div className="border border-gray-300 rounded px-3 py-2 text-sm bg-gray-50 text-gray-700">
                      ТОО «Первый Бит Казахстан»
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1 font-medium">Дата</label>
                    <div className="border border-gray-300 rounded px-3 py-2 text-sm bg-gray-50 text-gray-700 flex items-center gap-2">
                      <Calendar size={13} className="text-gray-400" />
                      07.06.2026
                    </div>
                  </div>
                </div>
              </div>

              {/* Counterparty field */}
              <div>
                <label className="block text-xs text-gray-500 mb-1 font-medium">
                  Контрагент <span className="text-red-500">*</span>
                </label>
                <div ref={dropdownRef} className="relative">
                  <button
                    onClick={() => setDropdownOpen(v => !v)}
                    className="w-full border-2 border-[#1e3a5f] rounded px-3 py-2.5 text-sm text-left flex items-center justify-between bg-white hover:bg-blue-50 transition-colors focus:outline-none"
                  >
                    <span className={selected ? 'text-gray-900 font-medium' : 'text-gray-400'}>
                      {selected ? selected.label : '— Выберите контрагента —'}
                    </span>
                    <ChevronDown size={14} className={`text-gray-500 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-300 rounded-lg shadow-xl z-30 overflow-hidden">
                      {COMPANIES.map(c => {
                        const colors = riskColor(c.risk)
                        return (
                          <button
                            key={c.bin}
                            onClick={() => selectCompany(c)}
                            className="w-full px-4 py-3 text-left hover:bg-blue-50 flex items-center justify-between gap-3 border-b border-gray-50 last:border-0"
                          >
                            <div>
                              <p className="text-sm font-medium text-gray-900">{c.label}</p>
                              <p className="text-xs text-gray-400 font-mono">БИН {c.bin}</p>
                            </div>
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${colors.bg} ${colors.text} ${colors.border}`}>
                              {c.risk}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Kompra inline hint — shown while loading */}
                {checkState === 'loading' && (
                  <div className="mt-2 flex items-center gap-2 text-xs text-gray-500 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                    <Loader2 size={13} className="animate-spin text-blue-600" />
                    <span className="font-medium text-blue-700">Kompra проверяет контрагента…</span>
                    <span className="text-blue-500">·  150+ источников · ~15–30 сек</span>
                  </div>
                )}
              </div>

              {/* Auto-filled fields */}
              {selected && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1 font-medium flex items-center gap-1">
                      <User size={10} /> Руководитель
                    </label>
                    <div className={`border border-gray-300 rounded px-3 py-2 text-sm transition-all ${filled ? 'bg-green-50 border-green-300 text-gray-900' : 'bg-gray-50 text-gray-400'}`}>
                      {filled ? selected.head : (filling ? <span className="animate-pulse text-gray-400">Заполняется…</span> : '—')}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1 font-medium flex items-center gap-1">
                      <Briefcase size={10} /> ОКЭД
                    </label>
                    <div className={`border border-gray-300 rounded px-3 py-2 text-sm transition-all ${filled ? 'bg-green-50 border-green-300 text-gray-900' : 'bg-gray-50 text-gray-400'}`}>
                      {filled ? selected.oked : (filling ? <span className="animate-pulse text-gray-400">Заполняется…</span> : '—')}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1 font-medium flex items-center gap-1">
                      <Users size={10} /> Сотрудников
                    </label>
                    <div className={`border border-gray-300 rounded px-3 py-2 text-sm transition-all ${filled ? 'bg-green-50 border-green-300 text-gray-900' : 'bg-gray-50 text-gray-400'}`}>
                      {filled ? (selected.employees || '0 (ИП)') : (filling ? <span className="animate-pulse text-gray-400">Заполняется…</span> : '—')}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1 font-medium flex items-center gap-1">
                      <MapPin size={10} /> Юридический адрес
                    </label>
                    <div className={`border border-gray-300 rounded px-3 py-2 text-sm transition-all ${filled ? 'bg-green-50 border-green-300 text-gray-900' : 'bg-gray-50 text-gray-400'}`}>
                      {filled ? selected.address : (filling ? <span className="animate-pulse text-gray-400">Заполняется…</span> : '—')}
                    </div>
                  </div>
                </div>
              )}

              {/* Contract risk block */}
              {checkState === 'done' && selected && (
                <div className={`rounded-xl border-2 p-4 ${
                  selected.risk === 'Высокий' ? 'bg-red-50 border-red-300' :
                  selected.risk === 'Средний' ? 'bg-amber-50 border-amber-300' :
                  'bg-green-50 border-green-300'
                }`}>
                  <div className="flex items-start gap-3 mb-3">
                    {selected.risk === 'Высокий' ? (
                      <AlertTriangle size={18} className="text-red-600 shrink-0 mt-0.5" />
                    ) : selected.risk === 'Средний' ? (
                      <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle size={18} className="text-green-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className={`font-bold text-sm ${
                        selected.risk === 'Высокий' ? 'text-red-800' :
                        selected.risk === 'Средний' ? 'text-amber-800' : 'text-green-800'
                      }`}>
                        Договорные риски Kompra — {selected.risk === 'Низкий' ? 'нарушений не выявлено' : selected.risk === 'Средний' ? 'требует внимания' : 'высокий риск'}
                      </p>
                      {selected.flags.length > 0 && (
                        <ul className="mt-1.5 space-y-1">
                          {selected.flags.map(f => (
                            <li key={f} className="text-xs flex items-start gap-1.5">
                              <span className="text-red-500 mt-0.5 shrink-0">▪</span>
                              <span className={selected.risk === 'Высокий' ? 'text-red-700' : 'text-amber-700'}>{f}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {selected.connections && (
                        <p className="text-xs mt-1.5 font-medium text-red-700">
                          Аффилирован с: {selected.connections}
                        </p>
                      )}
                      {selected.flags.length === 0 && (
                        <p className="text-xs text-green-700 mt-0.5">Контрагент прошёл проверку по всем критериям Kompra</p>
                      )}
                    </div>
                  </div>

                  {/* Sign button */}
                  {!signDone ? (
                    <button
                      onClick={handleSign}
                      className={`w-full py-2.5 rounded-lg text-sm font-bold transition-colors ${
                        selected.risk === 'Высокий'
                          ? 'bg-red-700 text-white hover:bg-red-800'
                          : selected.risk === 'Средний'
                            ? 'bg-amber-600 text-white hover:bg-amber-700'
                            : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {selected.risk === 'Высокий' ? '⚠ Подписать договор (риск!)' : 'Подписать и провести договор'}
                    </button>
                  ) : (
                    <div className="flex items-center justify-center gap-2 py-2.5 bg-gray-100 rounded-lg">
                      <CheckCircle size={16} className="text-green-600" />
                      <span className="text-sm font-semibold text-gray-700">Договор подписан и проведён · {docNum}</span>
                    </div>
                  )}

                  {/* Funnel hook: 1С user converts to a recurring Kompra subscriber */}
                  <div className="mt-3 pt-3 border-t border-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="text-xs text-gray-600">
                      Эта проверка — бесплатно. Подключите Kompra в 1С на постоянной основе:
                      безлимит проверок и автомониторинг контрагентов.
                    </p>
                    <button
                      onClick={() => navigate(`/proverka?bin=${selected.bin}`)}
                      className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-red-700 text-white text-xs font-bold rounded-lg hover:bg-red-800 transition-colors"
                    >
                      Оформить подписку Kompra
                      <ExternalLink size={11} />
                    </button>
                  </div>
                </div>
              )}

              {/* Empty state for contract area */}
              {checkState === 'idle' && (
                <div className="border-2 border-dashed border-gray-200 rounded-xl py-8 text-center">
                  <Building2 size={28} className="mx-auto text-gray-300 mb-2" />
                  <p className="text-sm text-gray-400">Выберите контрагента для создания договора</p>
                </div>
              )}

            </div>

            {/* Kompra sidebar */}
            <div className="w-72 shrink-0 bg-gray-50 p-4 space-y-4">
              {/* Kompra branding */}
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-red-700 rounded flex items-center justify-center">
                  <Shield size={13} className="text-white" />
                </div>
                <span className="text-sm font-bold text-gray-900">Kompra</span>
                <span className="text-xs text-gray-400">· Проверка контрагентов</span>
              </div>

              {checkState === 'idle' && (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Shield size={22} className="text-red-700" />
                  </div>
                  <p className="text-sm font-semibold text-gray-700 mb-1">Автопроверка контрагента</p>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Выберите контрагента — Kompra автоматически проверит его по 150+ госисточникам прямо в 1С
                  </p>
                </div>
              )}

              {checkState === 'loading' && (
                <div className="text-center py-4 space-y-3">
                  <Loader2 size={28} className="animate-spin text-red-600 mx-auto" />
                  <div>
                    <p className="text-sm font-bold text-gray-800">{selected?.label}</p>
                    <p className="text-xs text-gray-500">БИН {selected?.bin}</p>
                  </div>
                  <div className="space-y-1.5 text-left">
                    {['egov.kz…', 'kgd.gov.kz…', 'sud.gov.kz…', 'goszakup.gov.kz…'].map((src, i) => (
                      <div key={src} className="flex items-center gap-2 text-xs text-gray-500">
                        <Loader2 size={10} className="animate-spin text-blue-500 shrink-0" style={{ animationDelay: `${i * 0.2}s` }} />
                        {src}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400">Обрабатывается…</p>
                </div>
              )}

              {checkState === 'done' && selected && rc && (
                <div className="space-y-3">
                  {/* Score widget */}
                  <div className="bg-white rounded-xl border border-gray-200 p-3">
                    <div className="flex items-center gap-3">
                      <KScoreMini score={selected.score} />
                      <div>
                        <p className="text-sm font-bold text-gray-900">{selected.label.replace('ТОО «', '').replace('»', '').replace('ИП ', '')}</p>
                        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border ${rc.bg} ${rc.text} ${rc.border}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${rc.dot}`} />
                          {selected.risk} риск
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Auto-fill button */}
                  {!filled && (
                    <button
                      onClick={handleFillFromKompra}
                      disabled={filling}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#1e3a5f] text-white text-xs font-bold rounded-lg hover:bg-[#163257] transition-colors disabled:opacity-60"
                    >
                      {filling ? <Loader2 size={12} className="animate-spin" /> : <Building2 size={12} />}
                      {filling ? 'Заполняется…' : 'Заполнить из Kompra'}
                    </button>
                  )}
                  {filled && (
                    <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                      <CheckCircle size={13} />
                      Реквизиты заполнены из Kompra
                    </div>
                  )}

                  {/* Quick stats */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Факторы риска</span>
                      <span className={`font-bold ${selected.flags.length > 0 ? 'text-red-700' : 'text-green-700'}`}>
                        {selected.flags.length === 0 ? '✓ Нет' : selected.flags.length}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">НДС плательщик</span>
                      <span className="font-bold text-gray-700">{selected.risk === 'Низкий' ? 'Да' : 'Нет'}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Аффилированность</span>
                      <span className={`font-bold ${selected.connections ? 'text-red-700' : 'text-green-700'}`}>
                        {selected.connections ? 'Обнаружена' : 'Нет'}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Источников проверено</span>
                      <span className="font-bold text-gray-700">21</span>
                    </div>
                  </div>

                  <Link
                    to={`/proverka?bin=${selected.bin}`}
                    className="flex items-center justify-center gap-1.5 w-full py-2 border border-red-200 text-red-700 text-xs font-semibold rounded-lg hover:bg-red-50 transition-colors"
                  >
                    Полный отчёт Kompra
                    <ExternalLink size={11} />
                  </Link>

                  <p className="text-[10px] text-gray-400 text-center leading-relaxed">
                    Данные обновлены: 07.06.2026 · egov.kz · kgd.gov.kz · 19 ещё
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Explanation cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          {[
            {
              icon: Building2,
              title: 'Встроен в рабочий процесс',
              desc: 'Kompra срабатывает при добавлении любого нового контрагента в 1С — без переключения между системами',
            },
            {
              icon: Shield,
              title: 'Автозаполнение реквизитов',
              desc: 'Данные из Kompra (ОКЭД, руководитель, адрес) заполняют карточку 1С одной кнопкой — экономия 5–7 минут',
            },
            {
              icon: AlertTriangle,
              title: 'Стоп-сигнал перед подписью',
              desc: 'Высокорисковые компании блокируют подпись договора с предупреждением — предотвращая проблемные сделки',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center mb-3">
                <Icon size={17} className="text-red-700" />
              </div>
              <p className="text-sm font-bold text-gray-900 mb-1">{title}</p>
              <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
        </>
        )}
      </div>

      {/* High-risk warning modal */}
      {showWarning && selected && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-red-700 px-6 py-4 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle size={22} className="text-white shrink-0 mt-0.5" />
                <div>
                  <p className="text-white font-bold text-lg">Высокий риск</p>
                  <p className="text-red-200 text-sm">Компетентный офицер рекомендует отказать</p>
                </div>
              </div>
              <button onClick={() => setShowWarning(false)} className="text-white/60 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="font-semibold text-gray-900 mb-1">{selected.label}</p>
                <p className="text-sm text-gray-500">K-Score: <span className="font-bold text-red-700">{selected.score}/100</span> · {selected.risk} риск</p>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 space-y-1.5">
                {selected.flags.map(f => (
                  <div key={f} className="flex items-start gap-2 text-sm">
                    <span className="text-red-500 shrink-0 mt-0.5">▪</span>
                    <span className="text-red-800">{f}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500">
                Подписание договора с данным контрагентом несёт налоговые и репутационные риски.
                Рекомендуется запросить дополнительную документацию или отказать в сделке.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowWarning(false)}
                  className="flex-1 py-2.5 bg-gray-900 text-white font-semibold rounded-xl text-sm hover:bg-gray-800"
                >
                  Отказать в сделке
                </button>
                <button
                  onClick={forceSign}
                  className="flex-1 py-2.5 border border-gray-300 text-gray-600 font-medium rounded-xl text-sm hover:bg-gray-50"
                >
                  Принять риск и подписать
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
