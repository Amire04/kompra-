import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, Loader2, User, Zap, LayoutDashboard } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { PARTNER_ID } from '../lib/types'
import { DEMO_MODE } from '../lib/demo'

export default function Login() {
  const { user, profile, quickLoginCustomer, quickLoginPartner, demoSignIn } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [company, setCompany] = useState('')
  const [loading, setLoading] = useState(false)
  const [demoLoading, setDemoLoading] = useState<'customer' | 'partner' | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (user && profile) {
      navigate(profile.role === 'partner' ? '/partner' : '/kabinet', { replace: true })
    }
  }, [user, profile, navigate])

  async function handleSubmit() {
    setError('')
    setSuccess('')
    // No real backend configured — sign in as the demo customer so the
    // form never shows a confusing connection error during a pitch.
    if (DEMO_MODE) {
      demoSignIn()
      setSuccess('Демо-режим — вход выполнен. Перенаправляем…')
      return
    }
    setLoading(true)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) { setError(error.message); return }
      } else {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { company_name: company, role: 'customer', partner_id: PARTNER_ID } },
        })
        if (error) { setError(error.message); return }
        await supabase.auth.signInWithPassword({ email, password })
        setSuccess('Аккаунт создан! Перенаправляем…')
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleQuickCustomer() {
    setDemoLoading('customer')
    try { await quickLoginCustomer() } finally { setDemoLoading(null) }
  }

  async function handleQuickPartner() {
    setDemoLoading('partner')
    try { await quickLoginPartner() } finally { setDemoLoading(null) }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="bg-red-700 text-white font-bold text-sm px-2 py-1 rounded">1С</div>
            <span className="font-bold text-xl text-gray-900">Первый Бит</span>
          </div>
          <p className="text-gray-500 text-sm">Партнёрский портал Kompra</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">

          {/* Quick demo logins — prominent for pitch */}
          <div className="p-5 bg-gradient-to-r from-gray-900 to-gray-800 border-b border-gray-700">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={14} className="text-yellow-400" />
              <p className="text-xs font-semibold text-yellow-400 uppercase tracking-wide">Быстрый вход (демо-сцена)</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleQuickCustomer}
                disabled={demoLoading !== null}
                className="flex items-center justify-center gap-2 px-3 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60"
              >
                {demoLoading === 'customer'
                  ? <Loader2 size={14} className="animate-spin" />
                  : <User size={14} />
                }
                Войти как клиент
              </button>
              <button
                onClick={handleQuickPartner}
                disabled={demoLoading !== null}
                className="flex items-center justify-center gap-2 px-3 py-2.5 bg-red-700/80 hover:bg-red-700 border border-red-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60"
              >
                {demoLoading === 'partner'
                  ? <Loader2 size={14} className="animate-spin" />
                  : <LayoutDashboard size={14} />
                }
                Войти как партнёр
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Кнопки создают демо-аккаунты автоматически — пароль вводить не нужно
            </p>
          </div>

          {/* Regular auth */}
          <div className="p-6">
            <div className="flex border border-gray-200 rounded-lg overflow-hidden mb-5">
              <button
                onClick={() => setMode('login')}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === 'login' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                Войти
              </button>
              <button
                onClick={() => setMode('register')}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === 'register' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                Регистрация
              </button>
            </div>

            <div className="space-y-3">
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

            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
            {success && <p className="mt-3 text-sm text-green-600">{success}</p>}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="mt-4 w-full py-3 bg-red-700 text-white font-semibold rounded-lg hover:bg-red-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
            </button>

            <p className="text-center text-xs text-gray-400 mt-3">
              Вход означает согласие с{' '}
              <Link to="/" className="underline">условиями сервиса</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
