import type { Metadata } from 'next';
import './globals.css';
import { DemoStoreProvider } from '@/lib/demo-store';
import { NavShell } from '@/components/ui';

export const metadata: Metadata = {
  title: 'st. GIGS — Trusted Student Earning Platform',
  description:
    'Discover verified student gigs with escrow-secured payouts, transparent match scores, and skill micro-challenges.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans">
        <DemoStoreProvider>
          <NavShell>{children}</NavShell>
        </DemoStoreProvider>
      </body>
    </html>
  );
}
