import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { firmId, accountNumber, notes } = await req.json()

  if (!firmId || !accountNumber) {
    return NextResponse.json({ error: 'firmId and accountNumber are required' }, { status: 400 })
  }

  const adminSupabase = createAdminClient()

  // Create submission
  const { data: submission, error: subError } = await adminSupabase
    .from('submissions')
    .insert({
      user_id: user.id,
      firm_id: firmId,
      account_number: accountNumber,
      notes: notes || null,
    })
    .select()
    .single()

  if (subError) {
    return NextResponse.json({ error: subError.message }, { status: 500 })
  }

  // Create Phase 1 (pending payment)
  const phase1Price = parseFloat(process.env.PHASE1_PRICE || '99')

  const { data: phase, error: phaseError } = await adminSupabase
    .from('phases')
    .insert({
      submission_id: submission.id,
      phase_number: 1,
      status: 'pending_payment',
      amount: phase1Price,
    })
    .select()
    .single()

  if (phaseError) {
    return NextResponse.json({ error: phaseError.message }, { status: 500 })
  }

  return NextResponse.json({ submission, phase }, { status: 201 })
}
