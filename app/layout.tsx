import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'PropFirmPassing – Fast, Reliable Challenge Completion',
  description:
    'Professional prop firm challenge passing service. Submit your account, track progress with our real-time rabbit racing timeline, and get funded faster.',
  keywords: ['prop firm', 'challenge passing', 'FTMO', 'funded trader', 'trading challenge'],
  openGraph: {
    title: 'PropFirmPassing – Fast, Reliable Challenge Completion',
    description: 'Professional prop firm challenge passing service.',
    url: 'https://propfirmpassing.online',
    siteName: 'PropFirmPassing',
    type: 'website',
  },
  metadataBase: new URL('https://propfirmpassing.online'),
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'hsl(222 47% 9%)',
                color: 'hsl(210 40% 98%)',
                border: '1px solid hsl(222 47% 16%)',
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  )
}
