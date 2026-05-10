import Link from 'next/link'

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background px-4 py-20">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="text-blue-400 hover:text-blue-300 text-sm mb-8 inline-block">
          ← Back to home
        </Link>
        <h1 className="text-3xl font-bold mb-8">Terms of Service</h1>
        <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground">
          <p>Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">Service Description</h2>
            <p>PropFirmPassing provides challenge passing assistance for prop trading firm evaluations. Users submit their account information and our team handles the trading activity during the challenge period.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">Payment Terms</h2>
            <p>Payments are collected per phase before work begins. All payments are final and non-refundable once a phase has been activated (status changed to "active").</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">Account Credentials</h2>
            <p>We never ask for or store your prop firm login passwords. You are responsible for providing accurate account numbers. Do not share login credentials through our platform.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">No Guarantee of Passing</h2>
            <p>While we maintain a high pass rate, we cannot guarantee that every challenge will be passed. In the event of a failure, we will discuss remediation options with you.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">Contact</h2>
            <p>For questions, contact us at <a href="mailto:support@propfirmpassing.online" className="text-blue-400">support@propfirmpassing.online</a></p>
          </section>
        </div>
      </div>
    </div>
  )
}
