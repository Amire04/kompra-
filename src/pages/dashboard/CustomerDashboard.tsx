import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileSearch, Bell, CheckCircle, Clock, CreditCard, AlertTriangle, Shield } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import type { Check, Transaction } from '../../lib/types'

const MONITORING_DEMO = [
  {
    name: 'ТОО «Алтын Логистик»',
    bin: '050140001234',
    status: 'ok',
    lastCheck: '06.06.2026',
    alert: null,
  },
  {
    name: 'ТОО «СтройМонтаж KZ»',
    bin: '071240009876',
    status: 'alert',
    lastCheck: '06.06.2026',
    alert: 'Зафиксировано новое судебное дело — обновите риск-оценку',
  },
]

export default function CustomerDashboard() {
  const { user, profile } = useAuth()
  const [checks, setChecks] = useState<Check[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    Promise.all([
      supabase.from('checks').select('*, counterparties(name,k_score,risk_level)').eq('customer_id', user.id).order('created_at', { ascending: false }).limit(20),
      supabase.from('transactions').select('*').eq('customer_id', user.id).order('created_at', { ascending: false }).limit(10),
    ]).then(([{ data: c }, { data: t }]) => {
      setChecks((c as Check[]) ?? [])
      setTransactions((t as Transaction[]) ?? [])
      setLoading(false)
    })
  }, [user])

  const hasSubscription = transactions.some(t => t.plan === 'start' || t.plan === 'business' || t.plan === 'corporate')

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <div className="bg-red-700 text-white font-bold text-xs px-1.5 py-0.5 rounded">1С</div>
            <span className="text-sm text-gray-500 font-medium">Первый Бит × Kompra</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Мой кабинет</h1>
          <p className="text-gray-500 text-sm mt-0.5">{profile?.company_name ?? user?.email}</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">

        {/* Subscription status */}
        <div className={`rounded-xl p-5 border ${hasSubscription ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${hasSubscription ? 'bg-green-100' : 'bg-yellow-100'}`}>
                <CreditCard size={18} className={hasSubscription ? 'text-green-600' : 'text-yellow-600'} />
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {hasSubscription ? 'Подписка активна' : 'Нет активной подписки'}
                </p>
                <p className="text-sm text-gray-500">
                  {hasSubscription
                    ? 'Безлимитные проверки и мониторинг включены'
                    : 'Оформите подписку для доступа ко всем функциям'}
                </p>
              </div>
            </div>
            {!hasSubscription && (
              <Link to="/proverka" className="px-4 py-2 bg-red-700 text-white text-sm font-semibold rounded-lg hover:bg-red-800 transition-colors whitespace-nowrap">
                Оформить
              </Link>
            )}
          </div>
        </div>

        {/* Monitoring */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <Bell size={16} className="text-red-700" />
              На мониторинге
            </h2>
            <span className="text-xs text-gray-400">{MONITORING_DEMO.length} контрагента</span>
          </div>
          <div className="divide-y divide-gray-50">
            {MONITORING_DEMO.map(m => (
              <div key={m.bin} className="px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${m.status === 'ok' ? 'bg-green-400' : 'bg-red-500 animate-pulse'}`} />
                    <div>
                      <Link to={`/otchet/${m.bin}`} className="font-medium text-gray-900 hover:text-red-700 text-sm">
                        {m.name}
                      </Link>
                      <p className="text-xs text-gray-400 mt-0.5">БИН {m.bin} · Проверено {m.lastCheck}</p>
                      {m.alert && (
                        <div className="mt-2 flex items-start gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                          <AlertTriangle size={12} className="shrink-0 mt-0.5" />
                          {m.alert}
                        </div>
                      )}
                    </div>
                  </div>
                  <Link to={`/otchet/${m.bin}`} className="text-xs text-red-700 hover:underline shrink-0">
                    Открыть отчёт
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Checks history */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <FileSearch size={16} className="text-red-700" />
              История проверок
            </h2>
            <Link to="/proverka" className="text-xs text-red-700 hover:underline font-medium">
              + Новая проверка
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-gray-400">Загрузка…</div>
          ) : checks.length === 0 ? (
            <div className="py-12 text-center">
              <Shield size={32} className="mx-auto text-gray-200 mb-3" />
              <p className="text-gray-400 text-sm">Проверок пока нет</p>
              <Link to="/proverka" className="inline-block mt-3 px-4 py-2 bg-red-700 text-white text-sm font-semibold rounded-lg hover:bg-red-800">
                Проверить контрагента
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {checks.map(c => {
                const cp = c.counterparties as { name?: string; k_score?: number; risk_level?: string } | undefined
                return (
                  <div key={c.id} className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                        c.kind === 'full' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {c.kind === 'full' ? '✓' : '?'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{cp?.name ?? c.counterparty_bin}</p>
                        <p className="text-xs text-gray-400">
                          {c.kind === 'free' ? 'Бесплатная' : 'Полная'} проверка ·{' '}
                          {new Date(c.created_at).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {cp?.risk_level && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          cp.risk_level === 'Низкий' ? 'bg-green-100 text-green-700' :
                          cp.risk_level === 'Средний' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {cp.risk_level}
                        </span>
                      )}
                      {c.kind === 'full' ? (
                        <Link to={`/otchet/${c.counterparty_bin}`} className="text-xs text-red-700 hover:underline">
                          Открыть
                        </Link>
                      ) : (
                        <Clock size={13} className="text-gray-300" />
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Transactions */}
        {transactions.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <CheckCircle size={16} className="text-green-500" />
                Платежи
              </h2>
            </div>
            <div className="divide-y divide-gray-50">
              {transactions.map(t => (
                <div key={t.id} className="px-5 py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-gray-900">
                      {t.plan === 'trial' ? 'Тест 5 дней' : 'Подписка'}
                    </p>
                    <p className="text-xs text-gray-400">{new Date(t.created_at).toLocaleDateString('ru-RU')}</p>
                  </div>
                  <span className="font-semibold text-gray-900">₸{t.amount.toLocaleString('ru-RU')}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
