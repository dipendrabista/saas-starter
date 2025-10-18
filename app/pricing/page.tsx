import { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { EnhancedPricingTable } from '@/components/sections/EnhancedPricingTable';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { H1, H2, P, Lead } from '@/components/common/Typography';
import { Check } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Choose the perfect plan for your needs. Simple, transparent pricing with no hidden fees.',
};

const faqs = [
  {
    question: 'Can I change plans anytime?',
    answer:
      'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.',
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'We accept all major credit cards, PayPal, and bank transfers for annual plans.',
  },
  {
    question: 'Is there a free trial?',
    answer:
      'Yes, all paid plans include a 14-day free trial. No credit card required to start.',
  },
  {
    question: 'Do you offer refunds?',
    answer: 'We offer a 30-day money-back guarantee for all paid plans.',
  },
  {
    question: 'Can I cancel anytime?',
    answer:
      "Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your billing period.",
  },
  {
    question: 'Do you offer custom plans?',
    answer:
      'Yes, we offer custom enterprise plans for large organizations. Contact our sales team for more information.',
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        {/* Hero Section */}
        <section className="py-24 md:py-32">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <H1 className="sm:text-6xl">Simple, transparent pricing</H1>
              <Lead className="mt-6">
                Choose the plan that's right for you. All plans include our core
                features with no hidden fees.
              </Lead>
            </div>
          </div>
        </section>

        {/* Pricing Table Section */}
        <section className="py-24 md:py-32">
          <div className="container">
            <EnhancedPricingTable />
          </div>
        </section>

        {/* FAQ Section */}
        <section className="bg-muted/30 py-24 md:py-32">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <H2 className="sm:text-4xl">Frequently asked questions</H2>
              <P className="mt-6">
                Everything you need to know about our pricing and plans.
              </P>
            </div>

            <div className="mx-auto mt-26 max-w-2xl">
              <div className="space-y-8">
                {faqs.map((faq, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle className="text-lg">{faq.question}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base">
                        {faq.answer}
                      </CardDescription>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 md:py-32">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <H2 className="sm:text-4xl">Ready to get started?</H2>
              <P className="mt-6 text-lg">
                Join thousands of developers who are already building with our
                SaaS starter.
              </P>
              <div className="mt-20 flex items-center justify-center gap-x-6">
                <a
                  href="/auth/signup"
                  className="rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Start free trial
                </a>
                <a
                  href="/contact"
                  className="text-sm font-semibold leading-6 text-foreground hover:text-muted-foreground"
                >
                  Contact sales <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
