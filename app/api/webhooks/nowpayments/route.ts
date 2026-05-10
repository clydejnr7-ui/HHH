import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { verifyWebhookSignature } from '@/lib/nowpayments'
import { Resend } from 'resend'
import type { NowPaymentsWebhookPayload } from '@/types'

export async function POST(req: NextRequest) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  try {
    const rawBody = await req.text()
    const signature = req.headers.get('x-nowpayments-sig') || ''
    const ipnSecret = process.env.NOWPAYMENTS_IPN_SECRET || ''

    // Verify webhook signature
    if (ipnSecret && !verifyWebhookSignature(rawBody, signature, ipnSecret)) {
      console.error('[NowPayments Webhook] Invalid signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const payload: NowPaymentsWebhookPayload = JSON.parse(rawBody)
    console.log('[NowPayments Webhook] Received:', payload.payment_status, payload.order_id)

    const CONFIRMED_STATUSES = ['finished', 'confirmed', 'sending', 'partially_paid']

    if (!CONFIRMED_STATUSES.includes(payload.payment_status)) {
      return NextResponse.json({ received: true, ignored: true })
    }

    const phaseId = payload.order_id

    const supabase = createAdminClient()

    // Get phase + submission + profile info
    const { data: phase, error: phaseError } = await supabase
      .from('phases')
      .select(`
        *,
        submissions(
          *,
          profiles(email, full_name),
          prop_firms(name)
        )
      `)
      .eq('id', phaseId)
      .single()

    if (phaseError || !phase) {
      console.error('[NowPayments Webhook] Phase not found:', phaseId)
      return NextResponse.json({ error: 'Phase not found' }, { status: 404 })
    }

    if (phase.status !== 'pending_payment') {
      return NextResponse.json({ received: true, already_processed: true })
    }

    const startDate = new Date()
    const endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000)

    // Update phase to active
    const { error: updateError } = await supabase
      .from('phases')
      .update({
        status: 'active',
        payment_id: String(payload.payment_id),
        amount: payload.price_amount,
        paid_at: startDate.toISOString(),
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
      })
      .eq('id', phaseId)

    if (updateError) {
      console.error('[NowPayments Webhook] Update error:', updateError)
      return NextResponse.json({ error: 'Update failed' }, { status: 500 })
    }

    // Send confirmation email
    const submission = phase.submissions as any
    const userEmail = submission?.profiles?.email
    const userName = submission?.profiles?.full_name || 'Trader'
    const firmName = submission?.prop_firms?.name || 'Unknown Firm'

    if (userEmail) {
      try {
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || 'noreply@propfirmpassing.online',
          to: userEmail,
          subject: `Phase ${phase.phase_number} Started – PropFirmPassing`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0d1117; color: #e6edf3; padding: 40px; border-radius: 12px;">
              <h1 style="color: #60a5fa; font-size: 24px; margin-bottom: 8px;">Phase ${phase.phase_number} Started! 🐇</h1>
              <p style="color: #8b949e; margin-bottom: 24px;">Hi ${userName}, your payment has been confirmed and Phase ${phase.phase_number} is now active.</p>
              
              <div style="background: #161b22; border: 1px solid #30363d; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
                <div style="margin-bottom: 12px;">
                  <span style="color: #8b949e; font-size: 13px;">Prop Firm</span>
                  <div style="font-weight: 600; margin-top: 2px;">${firmName}</div>
                </div>
                <div style="margin-bottom: 12px;">
                  <span style="color: #8b949e; font-size: 13px;">Account</span>
                  <div style="font-family: monospace; margin-top: 2px;">${submission?.account_number}</div>
                </div>
                <div style="margin-bottom: 12px;">
                  <span style="color: #8b949e; font-size: 13px;">Phase</span>
                  <div style="font-weight: 600; margin-top: 2px;">Phase ${phase.phase_number}</div>
                </div>
                <div style="margin-bottom: 12px;">
                  <span style="color: #8b949e; font-size: 13px;">Start Date</span>
                  <div style="margin-top: 2px;">${startDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                </div>
                <div>
                  <span style="color: #8b949e; font-size: 13px;">End Date (7 days)</span>
                  <div style="margin-top: 2px;">${endDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                </div>
              </div>
              
              <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard" 
                 style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
                Track Progress →
              </a>
              
              <p style="color: #8b949e; font-size: 13px; margin-top: 24px;">
                Your rabbit is racing! Track your real-time progress in the dashboard.
              </p>
            </div>
          `,
        })
      } catch (emailErr) {
        console.error('[NowPayments Webhook] Email send failed:', emailErr)
        // Non-fatal — phase is already activated
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[NowPayments Webhook] Error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
