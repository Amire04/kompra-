import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  CheckCircle, XCircle, AlertTriangle, Shield, Building2,
  MapPin, Calendar, CreditCard, ExternalLink, ArrowLeft, Loader2,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Counterparty, Flag } from '../lib/types'
import KompraCopilot from '../components/copilot/KompraCopilot'

function KScoreRing({ score }: { score: number }) {
  const r = 60
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  const color = score >= 75 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626'
  return (
    <svg width="148" height="148" viewBox="0 0 148 148">
      <circle cx="74" cy="74" r={r} fill="none" stroke="#e5e7eb" strokeWidth="12" />
      <circle cx="74" cy="74" r={r} fill="none" stroke={color} strokeWidth="12"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        transform="rotate(-90 74 74)" style={{ transition: 'stroke-dasharray 1s ease' }}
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
      {cfg.icon}
      <span className="text-gray-800">{flag.text}</span>
    </div>
  )
}

function SourceRow({ name, status }: { name: string; status: string }) {
  const icon = status === 'ok'
    ? <CheckCircle size={14} className="text-green-500" />
    : status === 'warning'
      ? <AlertTriangle size={14} className="text-amber-500" />
      : <XCircle size={14} className="text-red-500" />
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0 text-sm">
      <span className="text-gray-700">{name}</span>
      <div className="flex items-center gap-1.5">
        {icon}
        <span className={
          status === 'ok' ? 'text-green-600' :
          status === 'warning' ? 'text-amber-600' : 'text-red-600'
        }>
          {status === 'ok' ? 'Чисто' : status === 'warning' ? 'Предупреждение' : 'Проблема'}
        </span>
      </div>
    </div>
  )
}

export default function FullReport() {
  const { bin } = useParams<{ bin: string }>()
  const navigate = useNavigate()
  const [cp, setCp] = useState<Counterparty | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!bin) return
    supabase.from('counterparties').select('*').eq('bin', bin).single()
      .then(({ data, error }) => {
        if (error || !data) { setError('Отчёт не найден'); return }
        setCp(data as Counterparty)
        setLoading(false)
      })
  }, [bin])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 size={28} className="animate-spin text-red-700" />
    </div>
  )

  if (error || !cp) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <p className="text-gray-500">{error || 'Отчёт недоступен'}</p>
      <Link to="/" className="text-red-700 hover:underline text-sm">На главную</Link>
    </div>
  )

  const riskColor = cp.risk_level === 'Низкий' ? 'text-green-700 bg-green-100' :
    cp.risk_level === 'Средний' ? 'text-amber-700 bg-amber-100' :
    'text-red-700 bg-red-100'

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-2">
            <div className="bg-red-700 text-white font-bold text-xs px-1.5 py-0.5 rounded">1С</div>
            <span className="text-sm text-gray-500">Первый Бит</span>
            <span className="text-gray-300">×</span>
            <Shield size={14} className="text-red-700" />
            <span className="text-sm text-gray-500">Kompra</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

        {/* Company header */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center">
                <Building2 size={24} className="text-gray-500" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{cp.bin}</span>
                  <span className="text-xs text-gray-400">{cp.type}</span>
                  {cp.vat && (
                    <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded">НДС</span>
                  )}
                </div>
                <h1 className="text-xl font-bold text-gray-900">{cp.name}</h1>
              </div>
            </div>
            <span className={`px-3 py-1.5 text-sm font-bold rounded-full ${riskColor}`}>
              {cp.risk_level} риск
            </span>
          </div>

          {/* Meta */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {cp.address && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <MapPin size={14} className="shrink-0" />
                {cp.address}
              </div>
            )}
            {cp.registered_on && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar size={14} className="shrink-0" />
                Зарегистрировано: {new Date(cp.registered_on).toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <CreditCard size={14} className="shrink-0" />
              {cp.vat ? 'Плательщик НДС' : 'Не плательщик НДС'}
            </div>
          </div>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left column (2/3) */}
          <div className="lg:col-span-2 space-y-6">

            {/* K-Score + summary */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <KScoreRing score={cp.k_score} />
                <div className="flex-1">
                  <h2 className="text-lg font-bold text-gray-900 mb-2">Итоговое заключение</h2>
                  <p className="text-gray-700 leading-relaxed">{cp.risk_summary}</p>
                </div>
              </div>
            </div>

            {/* Flags */}
            {cp.flags.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <AlertTriangle size={16} className="text-amber-500" />
                  Факторы риска ({cp.flags.length})
                </h2>
                <div className="space-y-2">
                  {cp.flags.map((f, i) => <FlagRow key={i} flag={f} />)}
                </div>
              </div>
            )}

            {/* Positives */}
            {cp.positives.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-500" />
                  Позитивные факторы ({cp.positives.length})
                </h2>
                <div className="space-y-2">
                  {cp.positives.map((p, i) => (
                    <div key={i} className="flex items-start gap-2.5 p-3 bg-green-50 border border-green-100 rounded-lg text-sm">
                      <CheckCircle size={15} className="text-green-500 shrink-0 mt-0.5" />
                      <span className="text-gray-800">{p.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sources */}
            {cp.sources.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <ExternalLink size={16} className="text-gray-500" />
                  Источники проверки
                </h2>
                <div>
                  {cp.sources.map((s, i) => (
                    <SourceRow key={i} name={s.name} status={s.status} />
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right column (1/3) — Copilot */}
          <div className="lg:col-span-1 h-fit sticky top-20">
            <KompraCopilot counterparty={cp} />
          </div>
        </div>
      </div>
    </div>
  )
}
