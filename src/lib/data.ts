import { supabase } from './supabase'
import { DEMO_MODE } from './demo'
import * as local from './demoData'
import type { Counterparty, Transaction, Check, PlanId } from './types'

// ════════════════════════════════════════════════════════════════════
// Unified data layer.
//
// Every component goes through these functions instead of touching
// `supabase` directly. Behaviour:
//   • DEMO_MODE (Supabase not configured) → use the local in-memory
//     dataset only. The whole demo runs with zero external deps.
//   • Configured → use Supabase, but if a request throws (no wifi, key
//     revoked, project paused) we fall back to the local dataset and
//     log a warning, so a live pitch never hits a white screen.
// Note: an *empty but successful* result in real mode is returned as-is
// (a brand-new customer legitimately has no checks) — we only fall back
// to local data on an actual error.
// ════════════════════════════════════════════════════════════════════

function warn(scope: string, e: unknown) {
  console.warn(`[data] ${scope} failed, falling back to local demo data`, e)
}

export async function fetchCounterparty(bin: string): Promise<Counterparty | null> {
  if (!DEMO_MODE) {
    try {
      const { data, error } = await supabase
        .from('counterparties').select('*').eq('bin', bin).single()
      if (!error && data) return data as Counterparty
      if (error) return local.getCounterparty(bin)
      return null
    } catch (e) {
      warn('fetchCounterparty', e)
    }
  }
  return local.getCounterparty(bin)
}

export async function recordCheck(check: {
  customer_id: string | null
  partner_id: string | null
  counterparty_bin: string
  kind: Check['kind']
}): Promise<void> {
  if (DEMO_MODE) { local.addCheck(check); return }
  try {
    await supabase.from('checks').insert(check)
  } catch (e) {
    warn('recordCheck', e)
    local.addCheck(check)
  }
}

export async function recordTransaction(tx: {
  customer_id: string | null
  partner_id: string | null
  plan: PlanId
  amount: number
  commission_amount: number
}): Promise<void> {
  if (DEMO_MODE) { local.addTransaction(tx); return }
  try {
    await supabase.from('transactions').insert(tx)
  } catch (e) {
    warn('recordTransaction', e)
    local.addTransaction(tx)
  }
}

export async function fetchPartnerTransactions(partnerId: string): Promise<Transaction[]> {
  if (!DEMO_MODE) {
    try {
      const { data, error } = await supabase
        .from('transactions').select('*').eq('partner_id', partnerId)
        .order('created_at', { ascending: true })
      if (!error) return (data as Transaction[]) ?? []
    } catch (e) {
      warn('fetchPartnerTransactions', e)
    }
  }
  return local.getPartnerTransactions(partnerId)
}

export async function fetchPartnerChecks(partnerId: string): Promise<Check[]> {
  if (!DEMO_MODE) {
    try {
      const { data, error } = await supabase
        .from('checks').select('*').eq('partner_id', partnerId)
      if (!error) return (data as Check[]) ?? []
    } catch (e) {
      warn('fetchPartnerChecks', e)
    }
  }
  return local.getPartnerChecks(partnerId)
}

export async function fetchCustomerChecks(customerId: string): Promise<Check[]> {
  if (!DEMO_MODE) {
    try {
      const { data, error } = await supabase
        .from('checks').select('*, counterparties(name,k_score,risk_level)')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false }).limit(20)
      if (!error) return (data as Check[]) ?? []
    } catch (e) {
      warn('fetchCustomerChecks', e)
    }
  }
  return local.getCustomerChecks(customerId)
}

export async function fetchCustomerTransactions(customerId: string): Promise<Transaction[]> {
  if (!DEMO_MODE) {
    try {
      const { data, error } = await supabase
        .from('transactions').select('*').eq('customer_id', customerId)
        .order('created_at', { ascending: false }).limit(10)
      if (!error) return (data as Transaction[]) ?? []
    } catch (e) {
      warn('fetchCustomerTransactions', e)
    }
  }
  return local.getCustomerTransactions(customerId)
}
