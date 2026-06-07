import { useState, useEffect } from 'react'
import { Search, Loader2, Zap } from 'lucide-react'
import { fetchCounterparty, recordCheck } from '../../lib/data'
import type { Counterparty } from '../../lib/types'
import { DEMO_BINS, PARTNER_ID } from '../../lib/types'
import TeaserResult from './TeaserResult'
import PricingModal from './PricingModal'
import AuthModal from '../auth/AuthModal'
import { useAuth } from '../../context/AuthContext'

interface Props {
  onFullReport?: (bin: string) => void
  compact?: boolean
  /** When provided, the widget prefills this BIN and runs the check on mount.
   *  Used to funnel users coming from the 1С demo (/proverka?bin=...). */
  initialBin?: string
}

export default function CheckWidget({ onFullReport, compact = false, initialBin }: Props) {
  const [bin, setBin] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Counterparty | null>(null)
  const [error, setError] = useState('')
  const [showPricing, setShowPricing] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (initialBin) {
      setBin(initialBin)
      handleSearch(initialBin)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBin])

  async function handleSearch(targetBin?: string) {
    const query = (targetBin ?? bin).trim()
    if (!query) { setError('Введите БИН или ИИН'); return }
    setError('')
    setLoading(true)
    setResult(null)

    try {
      const data = await fetchCounterparty(query)

      if (!data) {
        setError('Контрагент не найден в базе. Попробуйте один из демо-БИН ниже.')
        setLoading(false)
        return
      }

      // Record free check (anonymous ok)
      await recordCheck({
        customer_id: user?.id ?? null,
        partner_id: PARTNER_ID,
        counterparty_bin: query,
        kind: 'free',
      })

      setResult(data)
    } catch {
      setError('Не удалось выполнить проверку. Попробуйте ещё раз.')
    } finally {
      setLoading(false)
    }
  }

  function handleOpenFull() {
    if (!user) { setShowAuth(true); return }
    setShowPricing(true)
  }

  function handleAfterAuth() {
    setShowAuth(false)
    setShowPricing(true)
  }

  function handlePaid() {
    setShowPricing(false)
    if (result && onFullReport) onFullReport(result.bin)
  }

  return (
    <div className="w-full">
      {/* Search bar */}
      <div className={`flex gap-2 ${compact ? 'flex-col sm:flex-row' : ''}`}>
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={bin}
            onChange={e => setBin(e.target.value.replace(/\D/g, '').slice(0, 12))}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Введите БИН или ИИН (12 цифр)"
            className="w-full pl-9 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent"
            maxLength={12}
          />
        </div>
        <button
          onClick={() => handleSearch()}
          disabled={loading}
          className="px-6 py-3 bg-red-700 text-white font-semibold rounded-lg hover:bg-red-800 transition-colors disabled:opacity-60 flex items-center gap-2 whitespace-nowrap"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
          Проверить бесплатно
        </button>
      </div>

      {/* Quick picks */}
      <div className="mt-3">
        <p className="text-xs text-gray-500 mb-2">Быстрая проверка (демо):</p>
        <div className="flex flex-wrap gap-2">
          {DEMO_BINS.map(d => (
            <button
              key={d.bin}
              onClick={() => { setBin(d.bin); handleSearch(d.bin) }}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                d.risk === 'Низкий'
                  ? 'border-green-200 text-green-700 bg-green-50 hover:bg-green-100'
                  : d.risk === 'Средний'
                    ? 'border-yellow-200 text-yellow-700 bg-yellow-50 hover:bg-yellow-100'
                    : 'border-red-200 text-red-700 bg-red-50 hover:bg-red-100'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Teaser result */}
      {result && (
        <div className="mt-6">
          <TeaserResult counterparty={result} onOpenFull={handleOpenFull} />
        </div>
      )}

      {showAuth && (
        <AuthModal onClose={() => setShowAuth(false)} onSuccess={handleAfterAuth} />
      )}
      {showPricing && result && (
        <PricingModal
          counterparty={result}
          onClose={() => setShowPricing(false)}
          onPaid={handlePaid}
        />
      )}
    </div>
  )
}
