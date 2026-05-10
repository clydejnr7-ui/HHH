import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { Resend } from 'resend'

async function getAdminUser() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') return null
  return user
}

// PATCH /api/admin/phases — update phase status (admin only)
// When a phase is marked 'passed', automatically creates the next phase
export async function PATCH(req: NextRequest) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const user = await getAdminUser()
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { phaseId, status } = await req.json()

  if (!phaseId || !status) {
    return NextResponse.json({ error: 'Missing phaseId or status' }, { status: 400 })
  }

  const validStatuses = ['pending_payment', 'active', 'passed', 'failed', 'expired']
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  }

  const adminSupabase = createAdminClient()

  // Fetch the phase with full context
  const { data: phase, error: fetchError } = await adminSupabase
    .from('phases')
    .select(`
      *,
      submissions(
        id,
        account_number,
        user_id,
        firm_id,
        prop_firms(name),
        profiles(email, full_name)
      )
    `)
    .eq('id', phaseId)
    .single()

  if (fetchError || !phase) {
    return NextResponse.json({ error: 'Phase not found' }, { status: 404 })
  }

  // Build update payload
  const updates: Record<string, any> = { status }

  if (status === 'active' && !phase.start_date) {
    const startDate = new Date()
    const endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000)
    updates.start_date = startDate.toISOString()
    updates.end_date = endDate.toISOString()
  }

  const { data: updatedPhase, error: updateError } = await adminSupabase
    .from('phases')
    .update(updates)
    .eq('id', phaseId)
    .select()
    .single()

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  const submission = phase.submissions as any
  const userEmail = submission?.profiles?.email
  const userName = submission?.profiles?.full_name || 'Trader'
  const firmName = (submission?.prop_firms as any)?.name || 'Your Firm'
  const accountNumber = submission?.account_number

  let nextPhase = null

  // ─── AUTO-CREATE NEXT PHASE when marked 'passed' ─────────────────────────
  if (status === 'passed') {
    const nextPhaseNumber = phase.phase_number + 1
    const MAX_PHASES = 3 // configurable — typically Phase 1 & 2

    if (nextPhaseNumber <= MAX_PHASES) {
      // Check if a next phase already exists
      const { data: existing } = await adminSupabase
        .from('phases')
        .select('id')
        .eq('submission_id', phase.submission_id)
        .eq('phase_number', nextPhaseNumber)
        .single()

      if (!existing) {
        const priceMap: Record<number, string> = {
          2: process.env.PHASE2_PRICE || '79',
          3: process.env.PHASE3_PRICE || '69',
        }
        const nextAmount = parseFloat(priceMap[nextPhaseNumber] || '79')

        const { data: createdPhase } = await adminSupabase
          .from('phases')
          .insert({
            submission_id: phase.submission_id,
            phase_number: nextPhaseNumber,
            status: 'pending_payment',
            amount: nextAmount,
          })
          .select()
          .single()

        nextPhase = createdPhase

        // Send "phase passed + next phase ready" email
        if (userEmail) {
          try {
            await resend.emails.send({
              from: process.env.RESEND_FROM_EMAIL || 'noreply@propfirmpassing.online',
              to: userEmail,
              subject: `Phase ${phase.phase_number} Passed! Phase ${nextPhaseNumber} is Ready – PropFirmPassing`,
              html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0d1117; color: #e6edf3; padding: 40px; border-radius: 12px;">
                  <h1 style="color: #34d399; font-size: 24px; margin-bottom: 8px;">
                    🏆 Phase ${phase.phase_number} Passed!
                  </h1>
                  <p style="color: #8b949e; margin-bottom: 24px;">
                    Congratulations ${userName}! Your Phase ${phase.phase_number} challenge has been completed successfully.
                  </p>

                  <div style="background: #161b22; border: 1px solid #30363d; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
                    <div style="margin-bottom: 10px;">
                      <span style="color: #8b949e; font-size: 13px;">Prop Firm</span>
                      <div style="font-weight: 600; margin-top: 2px;">${firmName}</div>
                    </div>
                    <div style="margin-bottom: 10px;">
                      <span style="color: #8b949e; font-size: 13px;">Account</span>
                      <div style="font-family: monospace; margin-top: 2px;">${accountNumber}</div>
                    </div>
                    <div style="padding: 10px 0; border-top: 1px solid #30363d; margin-top: 10px;">
                      <span style="color: #34d399; font-weight: 600; font-size: 14px;">
                        ✓ Phase ${phase.phase_number} — PASSED
                      </span>
                    </div>
                  </div>

                  <div style="background: #1a2744; border: 1px solid #2563eb40; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
                    <h2 style="color: #60a5fa; font-size: 16px; margin-bottom: 12px;">
                      Phase ${nextPhaseNumber} is now ready!
                    </h2>
                    <p style="color: #8b949e; font-size: 14px; margin-bottom: 12px;">
                      Pay for Phase ${nextPhaseNumber} to continue your challenge and get your funded account.
                    </p>
                    <div style="color: #e6edf3; font-weight: 600; font-size: 20px; margin-bottom: 12px;">
                      $${nextAmount} USD
                    </div>
                  </div>

                  <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard"
                     style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-bottom: 24px;">
                    Pay for Phase ${nextPhaseNumber} →
                  </a>

                  <p style="color: #8b949e; font-size: 12px; border-top: 1px solid #30363d; padding-top: 16px; margin: 0;">
                    PropFirmPassing · propfirmpassing.online
                  </p>
                </div>
              `,
            })
          } catch (emailErr) {
            console.error('[Admin Phase Update] Email send failed:', emailErr)
          }
        }
      }
    } else {
      // No more phases — send "all phases passed" email
      if (userEmail) {
        try {
          await resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL || 'noreply@propfirmpassing.online',
            to: userEmail,
            subject: `All Phases Passed! Your Funded Account is Ready – PropFirmPassing`,
            html: `
              <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0d1117; color: #e6edf3; padding: 40px; border-radius: 12px;">
                <h1 style="color: #34d399; font-size: 24px; margin-bottom: 8px;">
                  🎉 Congratulations! All Phases Passed!
                </h1>
                <p style="color: #8b949e; margin-bottom: 24px;">
                  Hi ${userName}, you have successfully completed all challenge phases for ${firmName} account #${accountNumber}.
                  Our team will contact you shortly with your funded account credentials.
                </p>
                <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard"
                   style="display: inline-block; background: #059669; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
                  View Dashboard →
                </a>
              </div>
            `,
          })
        } catch (emailErr) {
          console.error('[Admin Phase Update] Final email send failed:', emailErr)
        }
      }
    }
  }

  // ─── FAILED / EXPIRED email ───────────────────────────────────────────────
  if ((status === 'failed' || status === 'expired') && userEmail) {
    try {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'noreply@propfirmpassing.online',
        to: userEmail,
        subject: `Phase ${phase.phase_number} Update – PropFirmPassing`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0d1117; color: #e6edf3; padding: 40px; border-radius: 12px;">
            <h1 style="color: #ef4444; font-size: 24px; margin-bottom: 8px;">
              Phase ${phase.phase_number} — ${status === 'failed' ? 'Failed' : 'Expired'}
            </h1>
            <p style="color: #8b949e; margin-bottom: 24px;">
              Hi ${userName}, there was an issue with your Phase ${phase.phase_number} challenge for ${firmName} account #${accountNumber}.
              Please contact our support team to discuss next steps.
            </p>
            <a href="mailto:support@propfirmpassing.online"
               style="display: inline-block; background: #374151; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
              Contact Support →
            </a>
          </div>
        `,
      })
    } catch (emailErr) {
      console.error('[Admin Phase Update] Failed/expired email error:', emailErr)
    }
  }

  return NextResponse.json({ phase: updatedPhase, nextPhase })
}
