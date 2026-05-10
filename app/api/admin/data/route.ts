import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(req: NextRequest) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const adminSupabase = createAdminClient()

  const [{ data: submissions }, { data: firms }] = await Promise.all([
    adminSupabase
      .from('submissions')
      .select(`
        *,
        prop_firms(id, name),
        profiles(id, email, full_name),
        phases(*)
      `)
      .order('created_at', { ascending: false }),
    adminSupabase.from('prop_firms').select('*').order('name'),
  ])

  return NextResponse.json({ submissions: submissions || [], firms: firms || [] })
}
