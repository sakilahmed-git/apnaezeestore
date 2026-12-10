import type { Metadata, Viewport } from 'next';
import './globals.css';
import { StoreProvider } from '@/src/context/StoreContext';
import { StorefrontChrome } from '@/src/components/StorefrontChrome';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#282C3F' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  applicationName: 'ApnaEzeeStore',
  title: 'ApnaEzeeStore — Express Indian Bazaar & Lifestyle Store',
  description:
    'Shop verified electronics, fashion, footwear, homeware, and fragrances across India with express dispatch, live flash deals, and INR checkout.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ApnaEzee',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/icon.png', sizes: '64x64', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/icon.png',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'ApnaEzeeStore — Express Indian Bazaar & Lifestyle Store',
    description:
      'Shop verified electronics, fashion, footwear, homeware, and fragrances across India with express dispatch, live flash deals, and INR checkout.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ApnaEzeeStore — Express Indian Bazaar & Lifestyle Store',
    description:
      'Shop verified electronics, fashion, footwear, homeware, and fragrances across India with express dispatch, live flash deals, and INR checkout.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        />
        <link
          rel="manifest"
          href="/manifest.webmanifest"
          crossOrigin="use-credentials"
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-white text-[#282C3F] antialiased selection:bg-[#EA580C] selection:text-white"
      >
        <StoreProvider>
          <StorefrontChrome>{children}</StorefrontChrome>
        </StoreProvider>
      </body>
    </html>
  );
}
