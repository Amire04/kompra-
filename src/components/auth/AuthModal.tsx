import { useState } from 'react'
import { X, Mail, Lock, Loader2, User, Zap } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { PARTNER_ID } from '../../lib/types'
import { useAuth } from '../../context/AuthContext'
import { DEMO_MODE } from '../../lib/demo'

interface Props {
  onClose: () => void
  onSuccess: () => void
}

export default function AuthModal({ onClose, onSuccess }: Props) {
  const { quickLoginCustomer } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [company, setCompany] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // One-click demo customer — works offline (demo mode) and as a graceful
  // path in real mode (falls back to a demo identity if Supabase auth fails).
  async function handleDemo() {
    setError('')
    setLoading(true)
    try {
      await quickLoginCustomer()
      onSuccess()
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit() {
    setError('')
    // Without a configured backend, just sign in as the demo customer.
    if (DEMO_MODE) { await handleDemo(); return }
    setLoading(true)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) { setError(error.message); return }
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { company_name: company, partner_id: PARTNER_ID, role: 'customer' } },
        })
        if (error) { setError(error.message); return }
        // Auto sign-in after register
        await supabase.auth.signInWithPassword({ email, password })
      }
      onSuccess()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {mode === 'login' ? 'Войти в кабинет' : 'Создать аккаунт'}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">Первый Бит × Kompra</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        {/* Quick demo entry — keeps the funnel moving without typing credentials */}
        <button
          onClick={handleDemo}
          disabled={loading}
          className="w-full mb-4 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} className="text-yellow-400" />}
          Войти как демо-клиент
        </button>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400">или по email</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        <div className="space-y-3 mb-5">
          {mode === 'register' && (
            <div className="relative">
              <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Название компании"
                value={company}
                onChange={e => setCompany(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>
          )}
          <div className="relative">
            <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>
          <div className="relative">
            <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="password"
              placeholder="Пароль"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-3 bg-red-700 text-white font-semibold rounded-lg hover:bg-red-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
        </button>

        <p className="text-center text-sm text-gray-500 mt-4">
          {mode === 'login' ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
          <button
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="text-red-700 font-medium hover:underline"
          >
            {mode === 'login' ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </p>
      </div>
    </div>
  )
}
