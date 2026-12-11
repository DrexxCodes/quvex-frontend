import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import Script from 'next/script';
import type { Metadata, Viewport } from 'next';
import { CartProvider, CartSheet } from '@/features/cart';
import { PendingPaymentSync } from '@/features/checkout';
import { THEME_SCRIPT } from '@/components/layout/ThemeScript';
import { env } from '@/lib/env';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(env.appUrl),
  title: { default: 'Quvex: Quality, Verified, Exchange', template: '%s | Quvex' },
  description: 'Shop trusted sellers in one cart. Quality, verified, exchange.',
  applicationName: 'Quvex',
  appleWebApp: { capable: true, title: 'Quvex', statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1220' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <Script id="quvex-theme" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <CartProvider>
          {children}
          <CartSheet />
          <PendingPaymentSync />
        </CartProvider>
      </body>
    </html>
  );
}
