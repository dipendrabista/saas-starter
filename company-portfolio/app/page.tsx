'use client';

import React from 'react';

export default function Home() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const testimonials = React.useMemo(
    () => [
      { quote: 'They delivered on time with outstanding quality. The new product experience exceeded our expectations.', author: 'Sarah Wilson • VP Product' },
      { quote: 'Great communication and predictable delivery. The team was a true partner.', author: 'John Smith • CTO' },
      { quote: 'Exceeded our KPIs while maintaining accessibility and performance.', author: 'Emily Chen • Product Lead' },
    ],
    []
  );
  const [testimonialIdx, setTestimonialIdx] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => {
      setTestimonialIdx((i) => (i + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(id);
  }, [testimonials.length]);
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/20 dark:border-white/10 bg-white/70 dark:bg-gray-900/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-md bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-sm" />
            <span className="font-semibold text-gray-900 dark:text-gray-100">Acme Studio</span>
          </div>
          <nav className="hidden sm:flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
            <a href="#about" className="hover:text-gray-900 dark:hover:text-gray-200">About</a>
            <a href="#services" className="hover:text-gray-900 dark:hover:text-gray-200">Services</a>
            <a href="#portfolio" className="hover:text-gray-900 dark:hover:text-gray-200">Portfolio</a>
            <a href="#team" className="hover:text-gray-900 dark:hover:text-gray-200">Team</a>
            <a href="#contact" className="hover:text-gray-900 dark:hover:text-gray-200">Contact</a>
          </nav>
          <div className="flex items-center gap-2">
            <a href="#contact" className="hidden sm:inline-flex px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors">
              Contact Us
            </a>
            <button
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="sm:hidden inline-flex items-center justify-center h-10 w-10 rounded-md border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200"
            >
              <span className="block h-0.5 w-5 bg-current mb-1" />
              <span className="block h-0.5 w-5 bg-current mb-1" />
              <span className="block h-0.5 w-5 bg-current" />
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="sm:hidden border-t border-white/20 dark:border-white/10 bg-white/80 dark:bg-gray-900/80 backdrop-blur">
            <nav className="px-4 py-3 flex flex-col text-sm text-gray-700 dark:text-gray-300">
              {[
                ['About', '#about'],
                ['Services', '#services'],
                ['Portfolio', '#portfolio'],
                ['Team', '#team'],
                ['Contact', '#contact'],
              ].map(([label, href]) => (
                <a
                  key={href as string}
                  href={href as string}
                  onClick={() => setMobileOpen(false)}
                  className="py-2"
                >
                  {label as string}
                </a>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
          <div className="max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/70 dark:bg-white/10 backdrop-blur text-blue-700 dark:text-blue-300 text-sm font-medium mb-6 ring-1 ring-black/5 dark:ring-white/10">
              Trusted by 100+ clients
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.05] mb-5">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
                Design. Build. Ship.
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-6 sm:mb-8">
              We ship accessible, theme‑aware, and performant apps across web and mobile with predictable delivery.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <a href="#portfolio" className="px-6 py-3 sm:px-8 sm:py-4 text-lg font-semibold rounded-lg text-white bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/10 hover:shadow-blue-600/20 transition-all">
                View Portfolio
              </a>
              <a href="#services" className="px-6 py-3 sm:px-8 sm:py-4 text-lg font-semibold rounded-lg border border-gray-200 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur text-gray-900 dark:text-gray-100 hover:bg-white/90 dark:hover:bg-white/10 transition-colors">
                Our Services
              </a>
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-950">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">Who we are</span>
              </h2>
              <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
                Acme Studio is a product design and engineering partner. We help startups and enterprises ship accessible, theme‑aware, and performant apps across web and mobile. Our teams blend discovery, UX/UI, and full‑stack development with a practical focus on outcomes.
              </p>
            </div>
            <div className="lg:pl-6">
              <ul className="space-y-3">
                {['10+ years building SaaS, FinTech, GovTech','Design systems and WCAG‑aware UI','Secure APIs, data models, and deployments'].map((item) => (
                  <li key={item} className="flex items-start">
                    <span className="h-5 w-5 rounded-full bg-green-500 mt-0.5 mr-3" />
                    <span className="text-gray-700 dark:text-gray-300">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Stats + Clients */}
        <section className="px-4 sm:px-6 lg:px-8 py-10 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
              {[['Years','10+'],['Projects','120+'],['Clients','100+'],['Uptime','99.9%']].map(([label,value]) => (
                <div key={label} className="text-center p-4 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                  <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</div>
                  <div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              {['TechCorp','FinHub','GovSuite','RetailX','Healthio'].map((c) => (
                <div key={c} className="px-3 py-1.5 text-xs sm:text-sm rounded bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300">
                  {c}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-white dark:bg-gray-950">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10 sm:mb-12">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">Services</span>
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-lg">End‑to‑end capabilities to ship and scale</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {[
                ['Product Design','Research, UX, UI, and design systems'],
                ['Web Applications','Next.js, Node.js, secure and scalable'],
                ['Mobile Apps','React Native for iOS and Android'],
                ['Data & Analytics','Dashboards, metrics, and insights'],
              ].map(([title,desc]) => (
                <div key={title} className="p-6 rounded-xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur ring-1 ring-black/5 dark:ring-white/10 hover:shadow-xl hover:shadow-blue-600/5 transition-all">
                  <div className="inline-flex p-2 rounded-lg mb-3 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1.5">{title}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Portfolio */}
        <section id="portfolio" className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-6 sm:mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">Portfolio</span>
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Selected work across industries</p>
              </div>
              <a className="inline-flex items-center text-sm font-medium text-blue-600 dark:text-blue-400" href="/company-portfolio/projects">
                View all
                <span className="ml-1">→</span>
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {[
                ['Analytics SaaS','Web','Real‑time KPIs and exports',['Next.js','Postgres'],'/company-portfolio/projects/analytics-saas'],
                ['FinTech App','Mobile','Secure payments and KYC',['React Native','Stripe'],'/company-portfolio/projects/fintech-app'],
                ['Gov Services','Web','Accessible multilingual portal',['Next.js','WCAG2'],'/company-portfolio/projects/gov-services'],
              ].map(([title,subtitle,desc,tags,href]) => (
                <a href={href as string} key={title as string} className="group rounded-xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur overflow-hidden hover:shadow-2xl hover:shadow-blue-600/10 transition-all">
                  <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-850" />
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title as string}</h3>
                      <span className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">{subtitle as string}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1.5">{desc as string}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {(tags as string[]).map((t) => (
                        <span key={t} className="text-xs px-2 py-1 rounded bg-white/80 dark:bg-white/5 backdrop-blur border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300">{t}</span>
                      ))}
                    </div>
                    <div className="mt-4">
                      <span className="inline-flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:underline group-hover:translate-x-0.5 transition-transform">
                        View case study →
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Team & Testimonials */}
        <section id="team" className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-white dark:bg-gray-950">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">Our Team</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  ['John Doe','Founder & CEO','JD'],
                  ['Jane Smith','Design Lead','JS'],
                  ['Mike Johnson','Engineering Lead','MJ'],
                  ['Emily Davis','Product Manager','ED'],
                ].map(([name,role,initials]) => (
                  <div key={name as string} className="p-5 rounded-xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur">
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
                        {initials as string}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">{name as string}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{role as string}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">What clients say</span>
              </h2>
              <div className="p-5 rounded-xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur">
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  “{testimonials[testimonialIdx].quote}”
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  {testimonials[testimonialIdx].author}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {testimonials.map((_, i) => (
                      <button
                        key={i}
                        aria-label={`Go to testimonial ${i + 1}`}
                        onClick={() => setTestimonialIdx(i)}
                        className={`h-2.5 w-2.5 rounded-full transition-all ${i === testimonialIdx ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      aria-label="Previous testimonial"
                      onClick={() => setTestimonialIdx((i) => (i - 1 + testimonials.length) % testimonials.length)}
                      className="px-2 py-1 text-sm rounded border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10"
                    >
                      ← Prev
                    </button>
                    <button
                      aria-label="Next testimonial"
                      onClick={() => setTestimonialIdx((i) => (i + 1) % testimonials.length)}
                      className="px-2 py-1 text-sm rounded border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQs & Contact snapshot */}
        <section id="contact" className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">FAQs</span>
              </h2>
              <div className="divide-y divide-white/30 dark:divide-white/10 rounded-xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur">
                {[
                  ['What services do you offer?','Discovery, UX/UI, design systems, full‑stack development, QA, and delivery.'],
                  ['How do we start?','Share your goals; we align on scope/timeline and propose a plan.'],
                  ['What engagement models?','Fixed‑scope, time & materials, or dedicated team.'],
                ].map(([q,a]) => (
                  <div key={q as string} className="p-5 sm:p-6">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">{q as string}</p>
                    <p className="mt-1.5 text-gray-600 dark:text-gray-400">{a as string}</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to紫色-600">Locations</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  ['Kathmandu, Nepal','hello@acmestudio.com','+977-1-555-5555'],
                  ['Remote, Global','remote@acmestudio.com',''],
                ].map(([place,email,phone]) => (
                  <div key={place as string} className="p-5 rounded-xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">{place as string}</p>
                    <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                      {email && <p>{email as string}</p>}
                      {phone && <p>{phone as string}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600">
          <div className="pointer-events-none absolute inset-0 -z-10 opacity-40">
            <div className="absolute -top-20 left-1/3 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
            <div className="absolute -bottom-10 right-1/4 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          </div>
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
              Have a project in mind?
            </h2>
            <p className="text-lg sm:text-xl text-blue-100 mb-6 sm:mb-8">
              We’d love to hear about your goals.
            </p>
            <a href="mailto:hello@acmestudio.com" className="px-6 py-3 sm:px-8 sm:py-4 text-lg font-semibold rounded-lg bg-white text-blue-600 hover:bg-gray-100 transition-colors inline-flex items-center justify-center shadow">
              Contact Us
          </a>
        </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-sm text-gray-600 dark:text-gray-400">
          © {new Date().getFullYear()} Acme Studio. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
