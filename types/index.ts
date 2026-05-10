export interface Profile {
  id: string
  email: string
  role: 'user' | 'admin'
  full_name: string | null
  created_at: string
}

export interface PropFirm {
  id: number
  name: string
}

export interface Submission {
  id: string
  user_id: string
  firm_id: number
  account_number: string
  notes: string | null
  created_at: string
  prop_firms?: PropFirm
  profiles?: Profile
  phases?: Phase[]
}

export interface Phase {
  id: string
  submission_id: string
  phase_number: number
  status: 'pending_payment' | 'active' | 'passed' | 'failed' | 'expired'
  start_date: string | null
  end_date: string | null
  payment_id: string | null
  amount: number | null
  paid_at: string | null
  created_at: string
}

export interface NowPaymentsInvoice {
  id: string
  invoice_url: string
  payment_id: string
  payment_status: string
  price_amount: number
  price_currency: string
  order_id: string
  created_at: string
}

export interface NowPaymentsWebhookPayload {
  payment_id: number
  payment_status: string
  pay_address: string
  price_amount: number
  price_currency: string
  pay_amount: number
  pay_currency: string
  order_id: string
  order_description: string
  ipn_callback_url: string
  created_at: string
  updated_at: string
  purchase_id: string
  actually_paid: number
  outcome_amount: number
  outcome_currency: string
}
