import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Poppins } from 'next/font/google';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ServiceWorkerRegistration } from '@/components/service-worker-registration';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
// Geometric face close to the logo's lettering, for the wordmark and headings.
const poppins = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'MaxxCity Mart — Billing & Management System',
  description:
    'POS billing, inventory management and business analytics for MaxxCity Mart, Adilabad',
  keywords: ['POS', 'billing', 'inventory', 'MaxxCity Mart', 'Adilabad'],
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'MaxxCity POS', statusBarStyle: 'default' },
  icons: { icon: '/brand/maxxcity-mark.png', apple: '/brand/maxxcity-mark.png' },
  // The POS is an internal tool; keep it out of search indexes.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#0154A6',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Browser extensions write attributes onto <html> before React hydrates
    // (e.g. `crxlauncher=""`), which React reports as a hydration mismatch.
    // suppressHydrationWarning only applies to this element's own attributes,
    // one level deep — genuine mismatches in the page below still surface.
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${poppins.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <TooltipProvider>{children}</TooltipProvider>
        <ServiceWorkerRegistration />
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{ classNames: { toast: 'font-sans' } }}
        />
      </body>
    </html>
  );
}
