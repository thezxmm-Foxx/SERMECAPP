import type { Metadata, Viewport } from 'next'
import { Bebas_Neue, Rajdhani, JetBrains_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AuthProvider } from '@/contexts/AuthContext'
import { QuotationProvider } from '@/contexts/QuotationContext'
import { ChatProvider } from '@/contexts/ChatContext'
import { ToastProvider } from '@/contexts/ToastContext'
import './globals.css'

const bebasNeue = Bebas_Neue({ 
  subsets: ['latin'],
  variable: '--font-bebas-neue',
  weight: '400'
})

const rajdhani = Rajdhani({ 
  subsets: ['latin'],
  variable: '--font-rajdhani',
  weight: ['300', '400', '500', '600', '700']
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono'
})

export const metadata: Metadata = {
  title: 'SERMEC - Quotation Management',
  description: 'Professional quotation management for SERMEC Servicios Mecánicos',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#E31E24',
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${bebasNeue.variable} ${rajdhani.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <AuthProvider>
          <QuotationProvider>
            <ChatProvider>
              <ToastProvider>
                {children}
              </ToastProvider>
            </ChatProvider>
          </QuotationProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
