import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { DemoStoreProvider } from '@/lib/demo-store';
import { NavShell } from '@/components/ui';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'st. GIGS — Trusted Student Earning Platform',
  description:
    'Discover verified student gigs with escrow-secured payouts, transparent match scores, and skill micro-challenges.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${inter.variable}`}>
      <body className="font-sans">
        <DemoStoreProvider>
          <NavShell>{children}</NavShell>
        </DemoStoreProvider>
      </body>
    </html>
  );
}
