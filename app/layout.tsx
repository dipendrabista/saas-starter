import type { Metadata } from 'next';
import { Inter, Poppins } from 'next/font/google';
import { Providers } from '@/components/providers/Providers';
import { EnhancedErrorBoundary } from '@/components/common/EnhancedErrorBoundary';
import { PerformanceMonitor } from '@/components/common/PerformanceMonitor';
import { KeyboardShortcutsProvider } from './KeyboardShortcutsProvider';
import { Toaster } from 'sonner';
import MaintenanceChecker from '@/components/MaintenanceChecker';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://saas-starter.com'),
  title: {
    default: 'SaaS Starter - Modern Next.js Template',
    template: '%s | SaaS Starter',
  },
  description:
    'A modern, designer-quality Next.js SaaS Starter with TypeScript, Tailwind CSS, authentication, and premium UI components. Ship faster with production-ready code.',
  keywords: [
    'SaaS',
    'Next.js',
    'TypeScript',
    'Tailwind CSS',
    'Starter Kit',
    'React',
    'Modern UI',
    'Design System',
    'Premium Components',
    'Production Ready',
  ],
  authors: [{ name: 'SaaS Starter Team', url: 'https://saas-starter.com' }],
  creator: 'SaaS Starter',
  publisher: 'SaaS Starter',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://saas-starter.com',
    title: 'SaaS Starter - Modern Next.js Template',
    description:
      'A modern, designer-quality Next.js SaaS Starter with TypeScript, Tailwind CSS, authentication, and premium UI components.',
    siteName: 'SaaS Starter',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'SaaS Starter - Modern Next.js Template',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SaaS Starter - Modern Next.js Template',
    description:
      'A modern, designer-quality Next.js SaaS Starter with TypeScript, Tailwind CSS, authentication, and premium UI components.',
    creator: '@saasstarter',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${poppins.variable} font-sans antialiased bg-gray-50 dark:bg-gray-950`}
      >
        {/* Skip link for keyboard navigation */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <EnhancedErrorBoundary
          enableReporting={process.env.NODE_ENV === 'production'}
          showDetails={process.env.NODE_ENV === 'development'}
        >
          <KeyboardShortcutsProvider>
            <Providers>
              <MaintenanceChecker />
              {children}
              <PerformanceMonitor
                enabled={process.env.NODE_ENV === 'production'}
                reportInterval={30000}
              />
            </Providers>
          </KeyboardShortcutsProvider>
        </EnhancedErrorBoundary>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
