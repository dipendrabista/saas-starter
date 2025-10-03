import { Hero } from '@/components/sections/Hero';
import { EnhancedFeatures } from '@/components/sections/EnhancedFeatures';
import { EnhancedPricingTable } from '@/components/sections/EnhancedPricingTable';
import { EnhancedTestimonials } from '@/components/sections/EnhancedTestimonials';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content">
        <Hero />
        <EnhancedFeatures />
        <EnhancedPricingTable />
        <EnhancedTestimonials />
      </main>
      <Footer />
    </div>
  );
}
