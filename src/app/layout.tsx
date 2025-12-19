import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/components/AuthProvider'
import { Navigation } from '@/components/Navigation'
import { Footer } from '@/components/Footer'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Grapple Queens - Women-Only BJJ & Grappling Open Mats',
  description: 'Empowering women through safe, women-only Brazilian Jiu-Jitsu and grappling open mats. Find upcoming events, RSVP, and connect with our community.',
  keywords: 'BJJ, Brazilian Jiu-Jitsu, women-only, grappling, open mat, martial arts, women in BJJ',
  authors: [{ name: 'Grapple Queens' }],
  metadataBase: new URL('https://grapple-queens.web.app'),
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    title: 'Grapple Queens - Women-Only BJJ Open Mats',
    description: 'Empowering women through safe, women-only grappling spaces.',
    type: 'website',
    locale: 'en_US',
    images: ['/logo.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Grapple Queens',
    description: 'Women-only BJJ & grappling open mats',
    images: ['/logo.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#af2a5b',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <a 
            href="#main-content" 
            className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary-600 focus:text-white focus:rounded-md"
          >
            Skip to main content
          </a>
          <Navigation />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  )
}
