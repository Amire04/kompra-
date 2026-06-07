import { useState } from 'react'
import { X, CheckCircle, Loader2, Star, Zap, Lock } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Counterparty, PlanId } from '../../lib/types'
import { PARTNER_ID } from '../../lib/types'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

interface Props {
  counterparty: Counterparty
  onClose: () => void
  onPaid: () => void
}

interface Plan {
  id: PlanId
  name: string
  price: number
  priceLabel: string
  period: string
  checks: string
  features: string[]
  highlight?: boolean
  isTrial?: boolean
}

const PLANS: Plan[] = [
  {
    id: 'start',
    name: 'Старт',
    price: 10000,
    priceLabel: '₸10 000',
    period: '/мес · ₸120 000/год',
    checks: '50 проверок/мес',
    features: ['50 проверок в месяц', 'Полные PDF-отчёты', 'Мониторинг до 10 компаний'],
  },
  {
    id: 'business',
    name: 'Бизнес',
    price: 25000,
    priceLabel: '₸25 000',
    period: '/мес · ₸300 000/год',
    checks: '200 проверок/мес',
    features: ['200 проверок в месяц', 'Мониторинг безлимит', 'API-доступ', 'Экспорт PDF'],
    highlight: true,
  },
  {
    id: 'corporate',
    name: 'Корпоративный',
    price: 50000,
    priceLabel: '₸50 000',
    period: '/мес · ₸600 000/год',
    checks: 'Безлимит',
    features: ['Безлимит проверок', 'Приоритетная поддержка', 'SLA 99.9%', 'Обучение команды'],
  },
]

export default function PricingModal({ counterparty, onClose, onPaid }: Props) {
  const [selected, setSelected] = useState<PlanId>('business')
  const [paying, setPaying] = useState(false)
  const { user, refreshProfile } = useAuth()
  const navigate = useNavigate()

  async function handleActivate(planId: PlanId, amount: number) {
    if (!user) return
    setPaying(true)
    const commission = Math.round(amount * 0.30)
    try {
      await supabase.from('transactions').insert({
        customer_id: user.id,
        partner_id: PARTNER_ID,
        plan: planId,
        amount,
        commission_amount: commission,
      })
      await supabase.from('checks').insert({
        customer_id: user.id,
        partner_id: PARTNER_ID,
        counterparty_bin: counterparty.bin,
        kind: planId === 'trial' ? 'trial' : 'full',
      })
      await refreshProfile()
      onPaid()
      navigate(`/otchet/${counterparty.bin}`)
    } finally {
      setPaying(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] overflow-y-auto">

        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Полный доступ к Kompra</h2>
            <p className="text-sm text-gray-500">{counterparty.name}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Trial CTA — hero */}
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Zap size={16} className="text-yellow-400" />
                  <span className="text-sm font-bold text-yellow-400">ТЕСТОВЫЙ ПЕРИОД</span>
                </div>
                <p className="text-xl font-extrabold mb-1">5 рабочих дней — бесплатно</p>
                <p className="text-sm text-gray-300 mb-4">
                  Полный доступ ко всем функциям. Подключение за 1 рабочий день. Минимальный срок — 12 месяцев после теста.
                </p>
                <button
                  onClick={() => handleActivate('trial', 0)}
                  disabled={paying}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-100 transition-colors text-sm disabled:opacity-60"
                >
                  {paying ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
                  Активировать тест бесплатно
                </button>
              </div>
              <div className="text-right shrink-0 hidden sm:block">
                <p className="text-3xl font-black">₸0</p>
                <p className="text-xs text-gray-400">5 раб. дней</p>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium">или сразу оформить годовую подписку</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Subscription plans */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PLANS.map(plan => (
              <button
                key={plan.id}
                onClick={() => setSelected(plan.id)}
                className={`relative text-left p-4 rounded-xl border-2 transition-all ${
                  selected === plan.id
                    ? plan.highlight
                      ? 'border-red-700 bg-red-50'
                      : 'border-gray-900 bg-gray-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {plan.highlight && (
                  <span className="absolute -top-2.5 left-3 bg-red-700 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Star size={9} /> Популярный
                  </span>
                )}
                <p className="font-bold text-gray-900 text-sm mb-0.5">{plan.name}</p>
                <p className="text-xs text-red-700 font-semibold mb-1">{plan.checks}</p>
                <div className="mb-2">
                  <span className="text-lg font-extrabold text-gray-900">{plan.priceLabel}</span>
                  <span className="text-xs text-gray-500 block">{plan.period}</span>
                </div>
                <ul className="space-y-1">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-1.5 text-xs text-gray-600">
                      <CheckCircle size={11} className="text-green-500 mt-0.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                {selected === plan.id && (
                  <div className={`absolute top-3 right-3 w-4 h-4 rounded-full flex items-center justify-center ${plan.highlight ? 'bg-red-700' : 'bg-gray-900'}`}>
                    <div className="w-2 h-2 bg-white rounded-full" />
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Subscribe button */}
          {(() => {
            const plan = PLANS.find(p => p.id === selected)!
            return (
              <button
                onClick={() => handleActivate(plan.id, plan.price)}
                disabled={paying}
                className="w-full py-3 bg-red-700 text-white font-bold rounded-xl hover:bg-red-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2 text-sm"
              >
                {paying ? <Loader2 size={16} className="animate-spin" /> : null}
                Оформить подписку «{plan.name}» ({plan.priceLabel}/мес)
              </button>
            )
          })()}

          <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
            <div className="flex items-center gap-1"><Lock size={11} /> Безопасная оплата</div>
            <div className="flex items-center gap-1"><CheckCircle size={11} className="text-green-500" /> Доступ 24/7</div>
            <div className="flex items-center gap-1"><Star size={11} className="text-yellow-500" /> Партнёр получает 30% recurring</div>
          </div>
          <p className="text-center text-xs text-gray-400">
            Демо-оплата — реального списания не происходит · Минимальный срок подписки 12 месяцев
          </p>
        </div>
      </div>
    </div>
  )
}
