import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Shield, AlertTriangle, ChevronRight, Search, Filter, RefreshCw, ExternalLink,
} from 'lucide-react'
import { ALL_COUNTERPARTIES, getSupplierStats, lastCheckedLabel } from '../../lib/demoData'
import type { RiskLevel } from '../../lib/types'

function riskRank(r: RiskLevel): number {
  return r === 'Высокий' ? 0 : r === 'Средний' ? 1 : 2
}

function scoreColor(score: number): string {
  if (score >= 75) return '#16a34a'
  if (score >= 50) return '#d97706'
  return '#dc2626'
}

function ScorePill({ score }: { score: number }) {
  const color = scoreColor(score)
  return (
    <span
      className="inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-extrabold text-white shrink-0"
      style={{ backgroundColor: color }}
    >
      {score}
    </span>
  )
}

function riskColors(risk: RiskLevel) {
  if (risk === 'Низкий') return { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' }
  if (risk === 'Средний') return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' }
  return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' }
}

export default function SupplierRegistry() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [onlyFlagged, setOnlyFlagged] = useState(false)

  const stats = useMemo(() => getSupplierStats(), [])
  const attention = stats.high + stats.medium

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_COUNTERPARTIES
      .filter(c => (onlyFlagged ? c.flags.length > 0 : true))
      .filter(c => !q || c.name.toLowerCase().includes(q) || c.bin.includes(q))
      .slice()
      .sort((a, b) => riskRank(a.risk_level) - riskRank(b.risk_level) || a.k_score - b.k_score)
  }, [query, onlyFlagged])

  return (
    <div className="space-y-4">
      {/* Kompra contextual risk strip — the hook */}
      <div className="bg-gradient-to-r from-red-700 to-red-800 rounded-xl p-5 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center shrink-0">
              <Shield size={20} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-red-200 uppercase tracking-wide">Kompra · автопроверка справочника 1С</span>
                <span className="flex items-center gap-1 text-[10px] text-red-200">
                  <RefreshCw size={10} /> обновлено сегодня
                </span>
              </div>
              <p className="text-2xl font-extrabold leading-tight">
                {attention} из {stats.total} контрагентов требуют внимания
              </p>
              <p className="text-sm text-red-200 mt-0.5">
                <span className="font-bold text-white">{stats.high}</span> высокий риск ·{' '}
                <span className="font-bold text-white">{stats.medium}</span> средний риск ·{' '}
                проверено по 150+ госисточникам
              </p>
            </div>
          </div>
          <button
            onClick={() => setOnlyFlagged(v => !v)}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-red-700 text-sm font-bold rounded-lg hover:bg-red-50 transition-colors"
          >
            <Filter size={14} />
            {onlyFlagged ? 'Показать всех' : 'Показать проблемных'}
          </button>
        </div>
      </div>

      {/* 1С-style registry window */}
      <div className="bg-white rounded-xl shadow-xl border border-gray-300 overflow-hidden">
        {/* Title bar */}
        <div className="bg-[#1e3a5f] px-4 py-2 flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <span className="text-white/80 text-xs font-medium">1С:Предприятие 8.3 — [Справочник: Контрагенты]</span>
        </div>

        {/* Toolbar */}
        <div className="bg-[#f0f0f0] border-b border-gray-300 px-3 py-1.5 flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Поиск по наименованию или БИН"
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-300 rounded w-64 focus:outline-none focus:ring-1 focus:ring-[#1e3a5f]"
            />
          </div>
          <div className="flex-1" />
          <span className="text-xs text-gray-400 font-mono">Показано: {rows.length}</span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto max-h-[28rem] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50 z-10">
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wide border-b border-gray-200">
                <th className="px-4 py-2.5 font-medium">Контрагент</th>
                <th className="px-4 py-2.5 font-medium">БИН</th>
                <th className="px-4 py-2.5 font-medium text-center">K-Score</th>
                <th className="px-4 py-2.5 font-medium">Риск Kompra</th>
                <th className="px-4 py-2.5 font-medium hidden sm:table-cell">Проверен</th>
                <th className="px-4 py-2.5 font-medium text-right">Действие</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map(c => {
                const rc = riskColors(c.risk_level)
                const risky = c.flags.length > 0
                return (
                  <tr
                    key={c.bin}
                    onClick={() => navigate(`/proverka?bin=${c.bin}`)}
                    className={`cursor-pointer transition-colors ${risky ? 'hover:bg-red-50' : 'hover:bg-gray-50'}`}
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        {risky && <span className={`w-1.5 h-1.5 rounded-full ${rc.dot} shrink-0`} />}
                        <span className="font-medium text-gray-900">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-gray-500">{c.bin}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex justify-center"><ScorePill score={c.k_score} /></div>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${rc.bg} ${rc.text} ${rc.border}`}>
                        {risky && <AlertTriangle size={10} />}
                        {c.risk_level}
                        {c.flags.length > 0 && <span className="ml-0.5">· {c.flags.length}</span>}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-400 hidden sm:table-cell">{lastCheckedLabel(c.bin)}</td>
                    <td className="px-4 py-2.5 text-right">
                      <span className="inline-flex items-center gap-1 text-xs text-red-700 font-medium">
                        Открыть в Kompra
                        <ChevronRight size={12} />
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Footer note */}
        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between gap-3 flex-wrap">
          <p className="text-xs text-gray-500">
            Kompra проверяет весь справочник контрагентов автоматически и подсвечивает проблемных
            прямо в 1С — без выгрузок и ручных проверок.
          </p>
          <button
            onClick={() => navigate('/proverka')}
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-red-700 text-white text-xs font-bold rounded-lg hover:bg-red-800 transition-colors"
          >
            Подключить Kompra ко всему справочнику
            <ExternalLink size={11} />
          </button>
        </div>
      </div>
    </div>
  )
}
