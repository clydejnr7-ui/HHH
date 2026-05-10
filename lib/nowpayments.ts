const API_URL = process.env.NOWPAYMENTS_API_URL || 'https://api.nowpayments.io/v1'
const API_KEY = process.env.NOWPAYMENTS_API_KEY!

export interface CreateInvoiceParams {
  priceAmount: number
  priceCurrency: string
  orderId: string
  orderDescription: string
  successUrl?: string
  cancelUrl?: string
  ipnCallbackUrl?: string
}

export interface InvoiceResponse {
  id: string
  invoice_url: string
  token_id: string
  order_id: string
  order_description: string
  price_amount: string
  price_currency: string
  created_at: string
  updated_at: string
}

export async function createInvoice(params: CreateInvoiceParams): Promise<InvoiceResponse> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://propfirmpassing.online'

  const response = await fetch(`${API_URL}/invoice`, {
    method: 'POST',
    headers: {
      'x-api-key': API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      price_amount: params.priceAmount,
      price_currency: params.priceCurrency || 'usd',
      order_id: params.orderId,
      order_description: params.orderDescription,
      success_url: params.successUrl || `${siteUrl}/dashboard?payment=success`,
      cancel_url: params.cancelUrl || `${siteUrl}/dashboard?payment=cancelled`,
      ipn_callback_url:
        params.ipnCallbackUrl || `${siteUrl}/api/webhooks/nowpayments`,
      is_fixed_rate: false,
      is_fee_paid_by_user: false,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`NowPayments API error: ${error}`)
  }

  return response.json()
}

export async function getPaymentStatus(paymentId: string) {
  const response = await fetch(`${API_URL}/payment/${paymentId}`, {
    headers: {
      'x-api-key': API_KEY,
    },
  })

  if (!response.ok) {
    throw new Error('Failed to get payment status')
  }

  return response.json()
}

export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const crypto = require('crypto')
  const hmac = crypto.createHmac('sha512', secret)
  hmac.update(payload)
  const digest = hmac.digest('hex')
  return digest === signature
}
