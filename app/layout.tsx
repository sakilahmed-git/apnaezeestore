import type { Metadata } from 'next';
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

export const metadata: Metadata = {
  title: 'ApnaEzeeStore — Express Indian Bazaar & Lifestyle Store',
  description:
    'Shop verified electronics, fashion, footwear, homeware, and fragrances across India with express dispatch, live flash deals, and INR checkout.',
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
      <body
        suppressHydrationWarning
        className="bg-[#F3F5F9] text-[#0F172A] antialiased selection:bg-[#1D4ED8] selection:text-white"
      >
        <StoreProvider>
          <StorefrontChrome>{children}</StorefrontChrome>
        </StoreProvider>
      </body>
    </html>
  );
}
