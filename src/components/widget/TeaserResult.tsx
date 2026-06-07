import { Lock, CheckCircle, AlertTriangle, XCircle, ChevronRight } from 'lucide-react'
import type { Counterparty, Flag } from '../../lib/types'

interface Props {
  counterparty: Counterparty
  onOpenFull: () => void
}

function KScoreRing({ score }: { score: number }) {
  const radius = 52
  const circ = 2 * Math.PI * radius
  const dash = (score / 100) * circ
  const color = score >= 75 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626'
  const textColor = score >= 75 ? 'text-green-600' : score >= 50 ? 'text-amber-600' : 'text-red-600'

  return (
    <div className="flex flex-col items-center">
      <svg width="128" height="128" viewBox="0 0 128 128">
        <circle cx="64" cy="64" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="10" />
        <circle
          cx="64" cy="64" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 64 64)"
          style={{ transition: 'stroke-dasharray 0.8s ease' }}
        />
        <text x="64" y="58" textAnchor="middle" fontSize="28" fontWeight="800" fill={color}>{score}</text>
        <text x="64" y="76" textAnchor="middle" fontSize="10" fill="#9ca3af" fontWeight="500">K-SCORE</text>
      </svg>
      <span className={`text-sm font-semibold ${textColor}`}>
        {score >= 75 ? 'Низкий риск' : score >= 50 ? 'Средний риск' : 'Высокий риск'}
      </span>
    </div>
  )
}

function RiskBadge({ level }: { level: string }) {
  const cfg = {
    'Низкий': 'bg-green-100 text-green-800 border-green-200',
    'Средний': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'Высокий': 'bg-red-100 text-red-800 border-red-200',
  }[level] ?? 'bg-gray-100 text-gray-800'
  return (
    <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full border ${cfg}`}>
      {level} риск
    </span>
  )
}

function FlagIcon({ severity }: { severity: Flag['severity'] }) {
  if (severity === 'high') return <XCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
  if (severity === 'medium') return <AlertTriangle size={15} className="text-amber-500 shrink-0 mt-0.5" />
  return <AlertTriangle size={15} className="text-yellow-400 shrink-0 mt-0.5" />
}

export default function TeaserResult({ counterparty, onOpenFull }: Props) {
  const { name, bin, type, k_score, risk_level, flags, positives } = counterparty
  const openFlags = flags.slice(0, Math.min(1, flags.length))
  const lockedFlags = flags.slice(Math.min(1, flags.length))
  const hasAnyFlags = flags.length > 0
  const hasAnyPositives = positives.length > 0

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-md overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded">{bin}</span>
              <span className="text-xs text-gray-500">{type}</span>
            </div>
            <h3 className="text-lg font-bold text-gray-900">{name}</h3>
          </div>
          <RiskBadge level={risk_level} />
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-col sm:flex-row gap-6">
          {/* K-Score */}
          <div className="flex-shrink-0 flex justify-center">
            <KScoreRing score={k_score} />
          </div>

          {/* Flags & positives */}
          <div className="flex-1 min-w-0 space-y-4">

            {/* Open flags or "clean" message */}
            {hasAnyFlags ? (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Выявленные факторы риска</p>
                <div className="space-y-1.5">
                  {openFlags.map((f, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-gray-800">
                      <FlagIcon severity={f.severity} />
                      <span>{f.text}</span>
                    </div>
                  ))}
                  {lockedFlags.map((_, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm relative">
                      <Lock size={15} className="text-gray-300 shrink-0 mt-0.5" />
                      <span className="blur-secret text-gray-400 select-none">
                        Скрытый фактор риска — детальная информация доступна в полном отчёте
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs text-gray-400 bg-white/90 px-2 py-0.5 rounded border border-gray-200 flex items-center gap-1">
                          <Lock size={10} /> Полный отчёт
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
                <CheckCircle size={16} className="shrink-0" />
                Существенных факторов риска не выявлено
              </div>
            )}

            {/* Positives (blurred) */}
            {hasAnyPositives && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Позитивные факторы</p>
                <div className="space-y-1.5">
                  {positives.slice(0, 1).map((p, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-green-700">
                      <CheckCircle size={14} className="text-green-500 shrink-0 mt-0.5" />
                      <span>{p.text}</span>
                    </div>
                  ))}
                  {positives.slice(1).map((_, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm relative">
                      <CheckCircle size={14} className="text-gray-200 shrink-0 mt-0.5" />
                      <span className="blur-secret text-gray-400">
                        Позитивный фактор — доступно в полном отчёте с подробностями
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs text-gray-400 bg-white/90 px-2 py-0.5 rounded border border-gray-200 flex items-center gap-1">
                          <Lock size={10} /> Полный отчёт
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Locked summary */}
            <div className="relative rounded-lg border border-dashed border-gray-300 p-3 bg-gray-50">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Заключение Kompra</p>
              <p className="text-sm blur-secret text-gray-500">
                Здесь находится итоговое заключение по контрагенту с рекомендацией о заключении договора
              </p>
              <div className="absolute inset-0 flex items-center justify-center rounded-lg">
                <span className="text-xs text-gray-500 bg-white px-3 py-1 rounded-full border border-gray-300 flex items-center gap-1.5 shadow-sm">
                  <Lock size={11} /> Доступно в полном отчёте
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* CTAs */}
        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onOpenFull}
            className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-red-700 text-white font-semibold rounded-lg hover:bg-red-800 transition-colors text-sm"
          >
            Открыть полный отчёт
            <ChevronRight size={16} />
          </button>
          <button
            onClick={onOpenFull}
            className="flex items-center justify-center gap-2 px-5 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors text-sm"
          >
            Включить мониторинг
          </button>
        </div>

        <p className="mt-3 text-center text-xs text-gray-400">
          Данные из 150+ государственных источников · Партнёрский сервис Kompra
        </p>
      </div>
    </div>
  )
}
