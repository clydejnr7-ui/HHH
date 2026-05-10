import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-8xl mb-6">🐇</div>
        <h1 className="text-4xl font-bold mb-3">404</h1>
        <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
          The rabbit hopped away. This page doesn&apos;t exist.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all"
        >
          Back to Home
        </Link>
      </div>
    </div>
  )
}
