import { Hero } from '@/components/sections/Hero';
import { Features } from '@/components/sections/Features';
import { PricingTable } from '@/components/sections/PricingTable';
import { Testimonials } from '@/components/sections/Testimonials';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content">
        <Hero />
        <Features />
        <PricingTable />
        <Testimonials />
      </main>
      <Footer />
    </div>
  );
}
