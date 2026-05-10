import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminPanel from './AdminPanel'

export default async function AdminPage() {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') {
    redirect('/dashboard')
  }

  // Fetch all submissions with related data
  const { data: submissions } = await supabase
    .from('submissions')
    .select(`
      *,
      prop_firms(id, name),
      profiles(id, email, full_name),
      phases(*)
    `)
    .order('created_at', { ascending: false })

  const { data: firms } = await supabase
    .from('prop_firms')
    .select('*')
    .order('name')

  return <AdminPanel initialSubmissions={submissions || []} initialFirms={firms || []} />
}
