export type RiskLevel = 'Низкий' | 'Средний' | 'Высокий'

export interface Flag {
  severity: 'low' | 'medium' | 'high'
  text: string
}

export interface Positive {
  text: string
}

export interface Source {
  name: string
  status: 'ok' | 'warning' | 'error'
}

export interface Counterparty {
  bin: string
  name: string
  type: string
  address: string | null
  registered_on: string | null
  vat: boolean
  k_score: number
  risk_level: RiskLevel
  flags: Flag[]
  positives: Positive[]
  sources: Source[]
  risk_summary: string | null
}

export interface Partner {
  id: string
  name: string
  commission_rate: number
}

export interface Profile {
  id: string
  role: 'customer' | 'partner'
  company_name: string | null
  partner_id: string | null
}

export interface Check {
  id: string
  customer_id: string | null
  partner_id: string | null
  counterparty_bin: string
  kind: 'free' | 'full'
  created_at: string
  counterparties?: Counterparty
}

export interface Transaction {
  id: string
  customer_id: string | null
  partner_id: string | null
  plan: 'single' | 'subscription'
  amount: number
  commission_amount: number
  created_at: string
}

export const PARTNER_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'

export const DEMO_BINS = [
  { bin: '050140001234', label: 'Алтын Логистик', risk: 'Низкий' as RiskLevel },
  { bin: '110340005678', label: 'Тенгри Агро', risk: 'Низкий' as RiskLevel },
  { bin: '870515300123', label: 'ИП Сериков А.Б.', risk: 'Средний' as RiskLevel },
  { bin: '071240009876', label: 'СтройМонтаж KZ', risk: 'Средний' as RiskLevel },
  { bin: '230940004321', label: 'Каспий Импорт', risk: 'Высокий' as RiskLevel },
  { bin: '190640007654', label: 'Орда Трейд', risk: 'Высокий' as RiskLevel },
]
