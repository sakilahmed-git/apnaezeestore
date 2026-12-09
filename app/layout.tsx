import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/src/context/StoreContext';
import { StorefrontChrome } from '@/src/components/StorefrontChrome';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-outfit',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#EA580C' },
    { media: '(prefers-color-scheme: dark)', color: '#0B1936' },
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
    <html
      lang="en"
      className={`${jakarta.variable} ${outfit.variable} ${jetbrains.variable}`}
    >
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <link
          rel="manifest"
          href="/manifest.webmanifest"
          crossOrigin="use-credentials"
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-[#FFFBF5] text-[#0B1936] antialiased selection:bg-[#EA580C] selection:text-white"
      >
        <StoreProvider>
          <StorefrontChrome>{children}</StorefrontChrome>
        </StoreProvider>
      </body>
    </html>
  );
}
