import Link from 'next/link'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background px-4 py-20">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="text-blue-400 hover:text-blue-300 text-sm mb-8 inline-block">
          ← Back to home
        </Link>
        <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
        <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground">
          <p>Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">Information We Collect</h2>
            <p>We collect your email address and name when you create an account. We also collect prop firm account numbers (not passwords or login credentials) that you submit for challenge passing.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">Payment Information</h2>
            <p>All payments are processed by NowPayments. We do not store your payment card or cryptocurrency wallet details. We only store payment confirmation IDs for our records.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">How We Use Your Information</h2>
            <p>We use your information solely to provide our challenge passing service, send you transactional emails about your submissions, and improve our platform. We do not sell your data to third parties.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">Contact</h2>
            <p>For privacy inquiries, contact us at <a href="mailto:support@propfirmpassing.online" className="text-blue-400">support@propfirmpassing.online</a></p>
          </section>
        </div>
      </div>
    </div>
  )
}
