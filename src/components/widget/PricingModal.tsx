import { useState } from 'react'
import { X, CheckCircle, Loader2, Star } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Counterparty } from '../../lib/types'
import { PARTNER_ID } from '../../lib/types'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

interface Props {
  counterparty: Counterparty
  onClose: () => void
  onPaid: () => void
}

const PLANS = [
  {
    id: 'single' as const,
    name: 'Разовый отчёт',
    price: 990,
    period: 'за отчёт',
    features: ['Полный риск-профиль', 'Все выявленные флаги', 'Источники проверки', 'Заключение Kompra Copilot'],
    highlight: false,
  },
  {
    id: 'subscription' as const,
    name: 'Подписка',
    price: 9900,
    period: 'в месяц',
    features: ['Безлимит проверок', 'Мониторинг изменений', 'Алерты по контрагентам', 'Выгрузка отчётов', 'Приоритетная поддержка'],
    highlight: true,
  },
]

export default function PricingModal({ counterparty, onClose, onPaid }: Props) {
  const [selected, setSelected] = useState<'single' | 'subscription'>('subscription')
  const [paying, setPaying] = useState(false)
  const { user, refreshProfile } = useAuth()
  const navigate = useNavigate()

  async function handlePay() {
    if (!user) return
    setPaying(true)

    const plan = PLANS.find(p => p.id === selected)!
    const commission = Math.round(plan.price * 0.30)

    try {
      // Insert transaction
      await supabase.from('transactions').insert({
        customer_id: user.id,
        partner_id: PARTNER_ID,
        plan: selected,
        amount: plan.price,
        commission_amount: commission,
      })

      // Record full check
      await supabase.from('checks').insert({
        customer_id: user.id,
        partner_id: PARTNER_ID,
        counterparty_bin: counterparty.bin,
        kind: 'full',
      })

      await refreshProfile()
      onPaid()
      navigate(`/otchet/${counterparty.bin}`)
    } finally {
      setPaying(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Откройте полный отчёт</h2>
            <p className="text-sm text-gray-500">{counterparty.name}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PLANS.map(plan => (
            <button
              key={plan.id}
              onClick={() => setSelected(plan.id)}
              className={`relative text-left p-5 rounded-xl border-2 transition-all ${
                selected === plan.id
                  ? plan.highlight
                    ? 'border-red-700 bg-red-50'
                    : 'border-gray-900 bg-gray-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {plan.highlight && (
                <span className="absolute -top-2.5 left-4 bg-red-700 text-white text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Star size={10} /> Популярный
                </span>
              )}
              <p className="font-bold text-gray-900 mb-1">{plan.name}</p>
              <div className="mb-3">
                <span className="text-2xl font-extrabold text-gray-900">₸{plan.price.toLocaleString('ru-RU')}</span>
                <span className="text-sm text-gray-500 ml-1">{plan.period}</span>
              </div>
              <ul className="space-y-1.5">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                    <CheckCircle size={13} className="text-green-500 mt-0.5 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              {selected === plan.id && (
                <div className={`absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center ${plan.highlight ? 'bg-red-700' : 'bg-gray-900'}`}>
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="px-6 pb-6">
          <button
            onClick={handlePay}
            disabled={paying}
            className="w-full py-3.5 bg-red-700 text-white font-bold rounded-xl hover:bg-red-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {paying ? <Loader2 size={18} className="animate-spin" /> : null}
            Оплатить и открыть отчёт (мок)
          </button>
          <p className="text-center text-xs text-gray-400 mt-2">
            Демо-оплата — реального списания не происходит. Интегратор получает 30% комиссию.
          </p>
        </div>
      </div>
    </div>
  )
}
