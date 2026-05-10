import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { LayoutDashboard, LogOut, Settings, Shield } from 'lucide-react'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const handleSignOut = async () => {
    'use server'
    const supabase = createClient()
    await supabase.auth.signOut()
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r border-border glass flex flex-col">
        <div className="p-6 border-b border-border">
          <Link href="/" className="text-xl font-bold gradient-text block">
            PropFirmPassing
          </Link>
          <p className="text-xs text-muted-foreground mt-1 truncate">
            {profile?.full_name || user.email}
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors text-sm font-medium group"
          >
            <LayoutDashboard className="w-4 h-4 text-muted-foreground group-hover:text-blue-400 transition-colors" />
            Dashboard
          </Link>

          {profile?.role === 'admin' && (
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors text-sm font-medium group"
            >
              <Shield className="w-4 h-4 text-muted-foreground group-hover:text-violet-400 transition-colors" />
              Admin Panel
            </Link>
          )}
        </nav>

        <div className="p-4 border-t border-border">
          <form action={handleSignOut}>
            <button
              type="submit"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors text-sm text-muted-foreground hover:text-foreground w-full"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
