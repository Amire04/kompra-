import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Profile } from '../lib/types'
import { PARTNER_ID } from '../lib/types'
import {
  DEMO_MODE,
  DEMO_CUSTOMER_USER, DEMO_PARTNER_USER,
  DEMO_CUSTOMER_PROFILE, DEMO_PARTNER_PROFILE,
} from '../lib/demo'

interface AuthCtx {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  signOut: () => Promise<void>
  quickLoginCustomer: () => Promise<void>
  quickLoginPartner: () => Promise<void>
  demoSignIn: () => void
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthCtx | null>(null)

async function ensureUser(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error?.message?.includes('Invalid login credentials')) {
    await supabase.auth.signUp({ email, password })
    await supabase.auth.signInWithPassword({ email, password })
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  async function fetchProfile(uid: string) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', uid)
      .single()
    setProfile(data ?? null)
  }

  async function refreshProfile() {
    if (user && !DEMO_MODE) await fetchProfile(user.id)
  }

  useEffect(() => {
    // In demo mode there is no Supabase session to restore.
    if (DEMO_MODE) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setUser(data.session?.user ?? null)
      if (data.session?.user) fetchProfile(data.session.user.id)
      setLoading(false)
    }).catch(() => setLoading(false))

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess)
      setUser(sess?.user ?? null)
      if (sess?.user) fetchProfile(sess.user.id)
      else setProfile(null)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Set the in-memory demo identity. Used directly in DEMO_MODE and as a
  // graceful fallback in real mode when a real session cannot be created
  // (the most common cause is "Confirm email" being enabled in Supabase,
  // which blocks immediate sign-in after sign-up).
  function applyDemoIdentity(role: 'customer' | 'partner') {
    if (role === 'partner') {
      setUser(DEMO_PARTNER_USER)
      setProfile(DEMO_PARTNER_PROFILE)
    } else {
      setUser(DEMO_CUSTOMER_USER)
      setProfile(DEMO_CUSTOMER_PROFILE)
    }
    setSession(null)
  }

  function demoSignIn() {
    applyDemoIdentity('customer')
  }

  async function signOut() {
    if (!DEMO_MODE) {
      try { await supabase.auth.signOut() } catch { /* ignore */ }
    }
    setUser(null)
    setSession(null)
    setProfile(null)
  }

  async function quickLoginCustomer() {
    if (DEMO_MODE) { applyDemoIdentity('customer'); return }
    try {
      await ensureUser('demo.customer@kompra.demo', 'Demo1234!')
      const { data } = await supabase.auth.getUser()
      if (data.user) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          role: 'customer',
          company_name: 'ТОО «ДемоКлиент»',
          partner_id: PARTNER_ID,
        }, { onConflict: 'id' })
        await fetchProfile(data.user.id)
      } else {
        console.warn('[auth] no session after quick login (Confirm email enabled?) — using demo identity')
        applyDemoIdentity('customer')
      }
    } catch (e) {
      console.warn('[auth] quick login failed — using demo identity', e)
      applyDemoIdentity('customer')
    }
  }

  async function quickLoginPartner() {
    if (DEMO_MODE) { applyDemoIdentity('partner'); return }
    try {
      await ensureUser('demo.partner@kompra.demo', 'Demo1234!')
      const { data } = await supabase.auth.getUser()
      if (data.user) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          role: 'partner',
          company_name: 'Первый Бит',
          partner_id: PARTNER_ID,
        }, { onConflict: 'id' })
        await fetchProfile(data.user.id)
      } else {
        console.warn('[auth] no session after quick login (Confirm email enabled?) — using demo identity')
        applyDemoIdentity('partner')
      }
    } catch (e) {
      console.warn('[auth] quick login failed — using demo identity', e)
      applyDemoIdentity('partner')
    }
  }

  return (
    <AuthContext.Provider value={{
      user, session, profile, loading,
      signOut, quickLoginCustomer, quickLoginPartner, demoSignIn, refreshProfile,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
