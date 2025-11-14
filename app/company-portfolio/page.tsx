'use client';

import React from 'react';
import { LayoutProvider } from '@/context/LayoutProvider';
import { CompanyPortfolioLayout } from '@/layouts';

export default function CompanyPortfolioPage() {
  const initialConfig = {
    variant: 'company-portfolio',
    sidebar: { enabled: false, collapsed: false, mini: false, position: 'left' as const },
    header: { enabled: true, sticky: true, showUserMenu: false, showNotifications: false, profilePosition: 'header' as const, notificationPosition: 'header' as const },
    footer: { enabled: true, sticky: false },
    theme: { mode: 'light' as const, colorScheme: 'blue' as const },
    content: { padding: 'md' as const },
  };

  return (
    <LayoutProvider initialConfig={initialConfig as any}>
      <CompanyPortfolioLayout
        headerTitle="Acme Studio"
        companyName="Acme Studio"
        tagline="Designing and building modern digital products."
        about={{
          heading: 'Who we are',
          description:
            'Acme Studio is a product design and engineering partner. We help startups and enterprises ship accessible, theme‑aware, and performant apps across web and mobile. Our teams blend discovery, UX/UI, and full‑stack development with a practical focus on outcomes.',
          highlights: [
            '10+ years building SaaS, FinTech, GovTech',
            'Design systems and WCAG‑aware UI',
            'Secure APIs, data models, and deployments',
          ],
        }}
        values={[
          { title: 'Quality', description: 'We sweat the details and ship confidently.' },
          { title: 'Velocity', description: 'Lean squads, short cycles, measurable progress.' },
          { title: 'Trust', description: 'Clear communication and predictable delivery.' },
        ]}
        stats={[
          { label: 'Years', value: '10+', detail: 'In business' },
          { label: 'Projects', value: '120+', detail: 'Delivered' },
          { label: 'Clients', value: '100+', detail: 'Worldwide' },
          { label: 'Uptime', value: '99.9%', detail: 'Production' },
        ]}
        clients={[
          { name: 'TechCorp' },
          { name: 'FinHub' },
          { name: 'GovSuite' },
          { name: 'RetailX' },
          { name: 'Healthio' },
        ]}
        techStack={[
          { name: 'Next.js' },
          { name: 'Node.js' },
          { name: 'TypeScript' },
          { name: 'PostgreSQL' },
          { name: 'TailwindCSS' },
          { name: 'AWS' },
        ]}
        certifications={[
          { name: 'ISO-ready process' },
          { name: 'WCAG-aware UI' },
          { name: 'Security-first reviews' },
        ]}
        services={[
          { id: 's1', title: 'Product Design', description: 'Research, UX, UI, and design systems' },
          { id: 's2', title: 'Web Applications', description: 'Next.js, Node.js, secure and scalable' },
          { id: 's3', title: 'Mobile Apps', description: 'React Native for iOS and Android' },
          { id: 's4', title: 'Data & Analytics', description: 'Dashboards, metrics, and insights' },
        ]}
        portfolio={[
          { id: 'p1', title: 'Analytics SaaS', subtitle: 'Web', description: 'Real‑time KPIs and exports', tags: ['Next.js', 'Postgres'], link: '#' },
          { id: 'p2', title: 'FinTech App', subtitle: 'Mobile', description: 'Secure payments and KYC', tags: ['React Native', 'Stripe'], link: '#' },
          { id: 'p3', title: 'Gov Services', subtitle: 'Web', description: 'Accessible multilingual portal', tags: ['Next.js', 'WCAG2'], link: '#' },
        ]}
        team={[
          { id: 't1', name: 'John Doe', role: 'CEO', initials: 'JD' },
          { id: 't2', name: 'Jane Smith', role: 'Design Lead', initials: 'JS' },
          { id: 't3', name: 'Mike Johnson', role: 'Engineering Lead', initials: 'MJ' },
          { id: 't4', name: 'Emily Davis', role: 'Product Manager', initials: 'ED' },
        ]}
        testimonials={[
          { id: 'ts1', quote: 'Outstanding partner—on time and high quality.', author: 'Sarah Wilson', role: 'VP Product' },
        ]}
        locations={[
          { city: 'Kathmandu', country: 'Nepal', phone: '+977-1-555-5555', email: 'hello@acmestudio.com' },
          { city: 'Remote', country: 'Global', email: 'remote@acmestudio.com' },
        ]}
        faqs={[
          { q: 'What services do you offer?', a: 'Discovery, UX/UI, design systems, full‑stack development, QA, and delivery.' },
          { q: 'How do we start?', a: 'Share your goals; we align on scope/timeline and propose a plan.' },
          { q: 'What engagement models?', a: 'Fixed‑scope, time & materials, or dedicated team.' },
        ]}
        contactCta={{
          heading: 'Have a project in mind?',
          subheading: 'We’d love to hear about your goals.',
          buttonText: 'Contact Us',
        }}
      />
    </LayoutProvider>
  );
}


