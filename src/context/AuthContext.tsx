import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Profile } from '../lib/types'
import { PARTNER_ID } from '../lib/types'

interface AuthCtx {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  signOut: () => Promise<void>
  quickLoginCustomer: () => Promise<void>
  quickLoginPartner: () => Promise<void>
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
    if (user) await fetchProfile(user.id)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setUser(data.session?.user ?? null)
      if (data.session?.user) fetchProfile(data.session.user.id)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess)
      setUser(sess?.user ?? null)
      if (sess?.user) fetchProfile(sess.user.id)
      else setProfile(null)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signOut() {
    await supabase.auth.signOut()
    setProfile(null)
  }

  async function quickLoginCustomer() {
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
    }
  }

  async function quickLoginPartner() {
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
    }
  }

  return (
    <AuthContext.Provider value={{
      user, session, profile, loading,
      signOut, quickLoginCustomer, quickLoginPartner, refreshProfile,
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
