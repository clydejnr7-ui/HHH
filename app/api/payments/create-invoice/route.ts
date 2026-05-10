import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createInvoice } from '@/lib/nowpayments'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { phaseId } = await req.json()

  if (!phaseId) {
    return NextResponse.json({ error: 'phaseId is required' }, { status: 400 })
  }

  // Get phase + verify it belongs to this user
  const { data: phase, error } = await supabase
    .from('phases')
    .select(`
      *,
      submissions!inner(
        user_id,
        account_number,
        prop_firms(name)
      )
    `)
    .eq('id', phaseId)
    .single()

  if (error || !phase) {
    return NextResponse.json({ error: 'Phase not found' }, { status: 404 })
  }

  const submission = phase.submissions as any
  if (submission.user_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (phase.status !== 'pending_payment') {
    return NextResponse.json({ error: 'Phase is not awaiting payment' }, { status: 400 })
  }

  const phasePriceMap: Record<number, string> = {
    1: process.env.PHASE1_PRICE || '99',
    2: process.env.PHASE2_PRICE || '79',
  }

  const amount = parseFloat(phasePriceMap[phase.phase_number] || '99')
  const firmName = (submission.prop_firms as any)?.name || 'Prop Firm'

  try {
    const invoice = await createInvoice({
      priceAmount: amount,
      priceCurrency: 'usd',
      orderId: phaseId,
      orderDescription: `${firmName} Account #${submission.account_number} – Phase ${phase.phase_number}`,
    })

    return NextResponse.json({
      invoiceUrl: invoice.invoice_url,
      invoiceId: invoice.id,
    })
  } catch (err: any) {
    console.error('[Create Invoice] Error:', err.message)
    return NextResponse.json(
      { error: err.message || 'Failed to create invoice' },
      { status: 500 }
    )
  }
}
