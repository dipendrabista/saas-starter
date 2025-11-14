export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  content: string[];
};

export const projects: Project[] = [
  {
    slug: 'analytics-saas',
    title: 'Analytics SaaS',
    subtitle: 'Web',
    description: 'Real‑time KPIs and exportable reports for enterprise teams.',
    tags: ['Next.js', 'Postgres', 'TailwindCSS'],
    content: [
      'Designed a modular dashboard with role-based widgets and granular permissions.',
      'Implemented streaming APIs for live metrics and server-side rendering for SEO.',
      'Delivered export pipelines (CSV, PDF) with scheduled email digests.',
    ],
  },
  {
    slug: 'fintech-app',
    title: 'FinTech Mobile App',
    subtitle: 'Mobile',
    description: 'Secure payments, KYC, and smart notifications.',
    tags: ['React Native', 'Stripe', 'OAuth2'],
    content: [
      'Built seamless onboarding with KYC and 2FA.',
      'Integrated card vault, payouts, and ledger reconciliation.',
      'Shipped push notifications and offline-first caching.',
    ],
  },
  {
    slug: 'gov-services',
    title: 'Gov Services Portal',
    subtitle: 'Web',
    description: 'Accessible multilingual portal for public services.',
    tags: ['Next.js', 'WCAG2', 'i18n'],
    content: [
      'Implemented multilingual UI with RTL support and language fallback.',
      'Met WCAG 2.1 AA with robust keyboard navigation and contrast.',
      'Optimized for low-bandwidth regions with image and script budgets.',
    ],
  },
];


