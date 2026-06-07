import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Users, FileSearch, TrendingUp, DollarSign, Code2, Copy, Check, RefreshCw, BarChart2 } from 'lucide-react'
import { fetchPartnerTransactions, fetchPartnerChecks } from '../../lib/data'
import { useAuth } from '../../context/AuthContext'
import type { Transaction, Check as CheckRow } from '../../lib/types'

const MONTH_NAMES: Record<string, string> = {
  '01': 'Янв', '02': 'Фев', '03': 'Мар',
  '04': 'Апр', '05': 'Май', '06': 'Июн',
  '07': 'Июл', '08': 'Авг', '09': 'Сен',
  '10': 'Окт', '11': 'Ноя', '12': 'Дек',
}

function getMonthKey(dateStr: string) {
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

function getMonthLabel(key: string) {
  const [, m] = key.split('-')
  return MONTH_NAMES[m] ?? key
}

const WIDGET_SNIPPET = `<!-- Kompra виджет проверки контрагентов (Первый Бит) -->
<script src="https://widget.kompra.kz/v1/embed.js"
  data-partner="pervybit"
  data-lang="ru"
  data-theme="red">
</script>
<div id="kompra-widget"></div>`

interface KpiCardProps {
  icon: React.ElementType
  label: string
  value: string
  sub?: string
  highlight?: boolean
}

function KpiCard({ icon: Icon, label, value, sub, highlight }: KpiCardProps) {
  return (
    <div className={`rounded-2xl border p-5 ${highlight ? 'bg-red-700 border-red-600 text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${highlight ? 'bg-white/20' : 'bg-red-50'}`}>
        <Icon size={20} className={highlight ? 'text-white' : 'text-red-700'} />
      </div>
      <p className={`text-sm font-medium mb-1 ${highlight ? 'text-red-100' : 'text-gray-500'}`}>{label}</p>
      <p className={`text-2xl font-extrabold tracking-tight ${highlight ? 'text-white' : 'text-gray-900'}`}>{value}</p>
      {sub && <p className={`text-xs mt-1 ${highlight ? 'text-red-200' : 'text-gray-400'}`}>{sub}</p>}
    </div>
  )
}

export default function PartnerDashboard() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [checks, setChecks] = useState<CheckRow[]>([])
  const [loading, setLoading] = useState(true)
  const [showSnippet, setShowSnippet] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!profile?.partner_id) { setLoading(false); return }
    Promise.all([
      fetchPartnerTransactions(profile.partner_id),
      fetchPartnerChecks(profile.partner_id),
    ]).then(([tx, chk]) => {
      setTransactions(tx)
      setChecks(chk)
    }).finally(() => setLoading(false))
  }, [profile?.partner_id])

  // "Проверок за месяц" derived from the real checks table (latest month present)
  const checksThisMonth = useMemo(() => {
    if (!checks.length) return 0
    const byMonth: Record<string, number> = {}
    checks.forEach(c => {
      const key = getMonthKey(c.created_at)
      byMonth[key] = (byMonth[key] ?? 0) + 1
    })
    const months = Object.keys(byMonth).sort()
    return byMonth[months[months.length - 1]]
  }, [checks])

  const kpis = useMemo(() => {
    const totalRevenue = transactions.reduce((s, t) => s + Number(t.amount), 0)
    const totalCommission = transactions.reduce((s, t) => s + Number(t.commission_amount), 0)
    const uniqueClients = new Set(transactions.map(t => t.customer_id).filter(Boolean)).size

    // MRR: sum of the most recent month's transactions
    const byMonth: Record<string, number> = {}
    transactions.forEach(t => {
      const key = getMonthKey(t.created_at)
      byMonth[key] = (byMonth[key] ?? 0) + Number(t.commission_amount)
    })
    const months = Object.keys(byMonth).sort()
    const mrr = months.length > 0 ? Math.round(byMonth[months[months.length - 1]]) : 0
    const arr = mrr * 12

    return { totalRevenue, totalCommission, uniqueClients, mrr, arr }
  }, [transactions])

  const chartData = useMemo(() => {
    const byMonth: Record<string, { revenue: number; commission: number }> = {}
    transactions.forEach(t => {
      const key = getMonthKey(t.created_at)
      if (!byMonth[key]) byMonth[key] = { revenue: 0, commission: 0 }
      byMonth[key].revenue += Number(t.amount)
      byMonth[key].commission += Number(t.commission_amount)
    })
    return Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, v]) => ({
        month: getMonthLabel(key),
        'Выручка Kompra': Math.round(v.revenue),
        'Ваша комиссия': Math.round(v.commission),
      }))
  }, [transactions])

  // Client table: group by customer_id
  const clientRows = useMemo(() => {
    const map: Record<string, { id: string; txCount: number; revenue: number; commission: number; firstDate: string }> = {}
    transactions.forEach(t => {
      const id = t.customer_id ?? 'anon'
      if (!map[id]) map[id] = { id, txCount: 0, revenue: 0, commission: 0, firstDate: t.created_at }
      map[id].txCount++
      map[id].revenue += Number(t.amount)
      map[id].commission += Number(t.commission_amount)
      if (t.created_at < map[id].firstDate) map[id].firstDate = t.created_at
    })
    return Object.values(map).sort((a, b) => b.revenue - a.revenue)
  }, [transactions])

  function copySnippet() {
    navigator.clipboard.writeText(WIDGET_SNIPPET).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center text-gray-400">Загрузка дашборда…</div>
  )

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="bg-red-700 text-white font-bold text-xs px-1.5 py-0.5 rounded">1С</div>
              <span className="text-sm text-gray-500 font-medium">Первый Бит</span>
              <span className="text-gray-300 mx-1">×</span>
              <span className="text-sm text-gray-500 font-medium">Kompra Partner</span>
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">Кабинет партнёра</h1>
              <span className="text-xs bg-amber-100 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-medium">
                Демо-данные
              </span>
            </div>
            <p className="text-gray-500 text-sm">Комиссия 30% · история засеяна для демонстрации</p>
          </div>
          <button
            onClick={() => navigate('/proverka')}
            className="px-4 py-2 bg-red-700 text-white text-sm font-semibold rounded-lg hover:bg-red-800 transition-colors hidden sm:block"
          >
            + Новая проверка
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">

        {/* Recurring revenue callout */}
        <div className="bg-gradient-to-r from-red-700 to-red-800 rounded-2xl p-5 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <RefreshCw size={14} className="text-red-300" />
                <span className="text-sm font-semibold text-red-200 uppercase tracking-wide">Повторяющаяся выручка · Лок-ин 12 месяцев</span>
              </div>
              <p className="text-3xl font-extrabold tracking-tight mb-0.5">
                ₸{kpis.mrr.toLocaleString('ru-RU')} <span className="text-lg font-semibold text-red-300">MRR</span>
              </p>
              <p className="text-sm text-red-200">
                ARR = <span className="font-bold text-white">₸{kpis.arr.toLocaleString('ru-RU')}</span> · клиенты платят каждый месяц без ре-продаж
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="flex items-center gap-2 mb-1">
                <BarChart2 size={14} className="text-red-300" />
                <span className="text-xs text-red-300">Комиссия за всё время</span>
              </div>
              <p className="text-2xl font-extrabold">₸{kpis.totalCommission.toLocaleString('ru-RU')}</p>
              <p className="text-xs text-red-300">30% с каждого платежа автоматически</p>
            </div>
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            icon={Users}
            label="Приведено клиентов"
            value={String(clientRows.length)}
            sub="уникальных компаний"
          />
          <KpiCard
            icon={FileSearch}
            label="Проверок за месяц"
            value={checksThisMonth.toLocaleString('ru-RU')}
            sub="в текущем месяце"
          />
          <KpiCard
            icon={TrendingUp}
            label="Выручка Kompra"
            value={`₸${kpis.totalRevenue.toLocaleString('ru-RU')}`}
            sub="атрибутировано партнёру"
          />
          <KpiCard
            icon={DollarSign}
            label="MRR комиссия"
            value={`₸${kpis.mrr.toLocaleString('ru-RU')}`}
            sub={`ARR ₸${kpis.arr.toLocaleString('ru-RU')}`}
            highlight
          />
        </div>

        {/* Chart */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-5">Выручка и комиссия по месяцам</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₸${(v / 1000).toFixed(0)}K`} width={60} />
                <Tooltip
                  formatter={(value: number) => `₸${value.toLocaleString('ru-RU')}`}
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Выручка Kompra" fill="#d1d5db" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Ваша комиссия" fill="#b91c1c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Client table */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-bold text-gray-900">Клиенты</h2>
            <span className="text-xs text-gray-400">{clientRows.length} компаний</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-5 py-3 font-medium">Клиент</th>
                  <th className="px-5 py-3 font-medium">Дата привлечения</th>
                  <th className="px-5 py-3 font-medium text-right">Оплат</th>
                  <th className="px-5 py-3 font-medium text-right">Выручка</th>
                  <th className="px-5 py-3 font-medium text-right text-red-700">Комиссия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {clientRows.map((c, i) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-gray-900">
                      ТОО «Клиент #{String(i + 1).padStart(2, '0')}»
                    </td>
                    <td className="px-5 py-3 text-gray-500">
                      {new Date(c.firstDate).toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-3 text-right text-gray-500">{c.txCount}</td>
                    <td className="px-5 py-3 text-right text-gray-900 font-medium">
                      ₸{Math.round(c.revenue).toLocaleString('ru-RU')}
                    </td>
                    <td className="px-5 py-3 text-right text-red-700 font-bold">
                      ₸{Math.round(c.commission).toLocaleString('ru-RU')}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-gray-200">
                <tr className="bg-gray-50 font-bold">
                  <td className="px-5 py-3 text-gray-900">Итого</td>
                  <td className="px-5 py-3" />
                  <td className="px-5 py-3 text-right text-gray-700">{transactions.length}</td>
                  <td className="px-5 py-3 text-right text-gray-900">₸{kpis.totalRevenue.toLocaleString('ru-RU')}</td>
                  <td className="px-5 py-3 text-right text-red-700 text-base">₸{kpis.totalCommission.toLocaleString('ru-RU')}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="px-5 py-3 text-xs text-gray-400 border-t border-gray-50">
            Историчные платежи (Янв–Май 2026) — демонстрационные. Подписки, оформленные
            в демо прямо сейчас, добавляются в эту таблицу и в MRR в реальном времени.
          </p>
        </div>

        {/* Widget snippet */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <button
            onClick={() => setShowSnippet(v => !v)}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center">
                <Code2 size={18} className="text-gray-600" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-900">Получить виджет для вашего сайта</p>
                <p className="text-xs text-gray-500">Один сниппет — и виджет появится на любой странице</p>
              </div>
            </div>
            <span className="text-xs text-red-700 font-medium">{showSnippet ? 'Скрыть' : 'Показать'}</span>
          </button>

          {showSnippet && (
            <div className="border-t border-gray-100 p-5">
              <div className="relative">
                <pre className="bg-gray-900 text-green-400 text-xs rounded-xl p-4 overflow-x-auto leading-relaxed">
                  {WIDGET_SNIPPET}
                </pre>
                <button
                  onClick={copySnippet}
                  className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs rounded-lg transition-colors"
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  {copied ? 'Скопировано' : 'Копировать'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Все конверсии с этого виджета автоматически атрибутируются вам как партнёру.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
