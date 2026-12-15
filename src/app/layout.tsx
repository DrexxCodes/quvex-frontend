import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import Script from 'next/script';
import type { Metadata, Viewport } from 'next';
import { CartProvider, CartSheet } from '@/features/cart';
import { PendingPaymentSync } from '@/features/checkout';
import { TourProvider } from '@/features/tour';
import { THEME_SCRIPT } from '@/components/layout/ThemeScript';
import { ZoomLock } from '@/components/layout/ZoomLock';
import { SPLASH_BOOT_SCRIPT, SplashScreen } from '@/components/splash';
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
  // Pinch-zoom is off so the app keeps its layout (<ZoomLock /> covers iOS, which ignores these two)
  maximumScale: 1,
  userScalable: false,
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
        <Script id="quvex-splash-boot" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: SPLASH_BOOT_SCRIPT }} />
        <SplashScreen />
        <ZoomLock />
        <CartProvider>
          <TourProvider>
            {children}
            <CartSheet />
            <PendingPaymentSync />
          </TourProvider>
        </CartProvider>
      </body>
    </html>
  );
}
