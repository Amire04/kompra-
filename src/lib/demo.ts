import type { User } from '@supabase/supabase-js'
import type { Profile } from './types'
import { PARTNER_ID } from './types'

// ──────────────────────────────────────────────────────────────────
// Demo mode detection
// ──────────────────────────────────────────────────────────────────
// The app is considered to be running in DEMO_MODE when Supabase is not
// really configured — i.e. the env vars are missing or still hold the
// placeholder values from .env.example. In that case all data access
// falls back to the local in-memory dataset (see demoData.ts) so the
// full pitch (teaser → paywall → partner dashboard) works with zero
// external dependencies — even with no wifi and no Supabase project.
const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? ''
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? ''

function looksLikePlaceholder(v: string): boolean {
  if (!v.trim()) return true
  return /your-project|your-anon|xxxxxxxx|example/i.test(v)
}

export const DEMO_MODE = looksLikePlaceholder(rawUrl) || looksLikePlaceholder(rawKey)

// ──────────────────────────────────────────────────────────────────
// Demo identities (used by quick-login and as a graceful fallback when
// Supabase auth fails — e.g. when "Confirm email" is enabled and the
// freshly created account cannot sign in immediately).
// ──────────────────────────────────────────────────────────────────
export const DEMO_CUSTOMER_USER = {
  id: 'demo-customer-id',
  email: 'demo.customer@kompra.demo',
} as unknown as User

export const DEMO_PARTNER_USER = {
  id: 'demo-partner-id',
  email: 'demo.partner@kompra.demo',
} as unknown as User

export const DEMO_CUSTOMER_PROFILE: Profile = {
  id: 'demo-customer-id',
  role: 'customer',
  company_name: 'ТОО «ДемоКлиент»',
  partner_id: PARTNER_ID,
}

export const DEMO_PARTNER_PROFILE: Profile = {
  id: 'demo-partner-id',
  role: 'partner',
  company_name: 'Первый Бит',
  partner_id: PARTNER_ID,
}
