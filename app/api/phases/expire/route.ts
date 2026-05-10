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

  const { phaseId } = await req.json()

  // Verify phase belongs to user
  const { data: phase } = await supabase
    .from('phases')
    .select('*, submissions!inner(user_id)')
    .eq('id', phaseId)
    .single()

  if (!phase) {
    return NextResponse.json({ error: 'Phase not found' }, { status: 404 })
  }

  const submission = phase.submissions as any
  if (submission.user_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (phase.status !== 'active') {
    return NextResponse.json({ error: 'Phase is not active' }, { status: 400 })
  }

  const adminSupabase = createAdminClient()
  await adminSupabase.from('phases').update({ status: 'expired' }).eq('id', phaseId)

  return NextResponse.json({ success: true })
}
