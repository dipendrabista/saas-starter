import Link from 'next/link';
import { Button } from '@/components/common/Button';
import { H1, Lead, P } from '@/components/common/Typography';
import { ArrowRight, Play } from 'lucide-react';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-muted/20 min-h-screen flex items-center">
      {/* Animated background elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div
          className="absolute top-1/3 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '1s' }}
        />
        <div
          className="absolute bottom-0 left-1/2 w-80 h-80 bg-primary/5 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '2s' }}
        />
      </div>

      <div className="container py-24 md:py-32 relative z-10">
        <div className="mx-auto max-w-4xl text-center">
          <div className="animate-fade-in-down">
            <H1 className="sm:text-6xl lg:text-7xl">
              Build your next{' '}
              <span className="gradient-text">SaaS application</span> with
              confidence
            </H1>
          </div>
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: '0.2s' }}
          >
            <Lead className="mx-auto mt-6 max-w-2xl text-lg">
              A fully optimized, production-ready Next.js SaaS Starter with
              TypeScript, Tailwind CSS, authentication, and all the tools you
              need to ship faster.
            </Lead>
          </div>
          <div
            className="mt-20 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up"
            style={{ animationDelay: '0.4s' }}
          >
            <Button size="xl" variant="gradient" asChild className="group">
              <Link href="/auth/signup">
                Get started
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-200" />
              </Link>
            </Button>
            <Button variant="outline" size="xl" asChild className="group">
              <Link href="#demo">
                <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                Watch demo
              </Link>
            </Button>
          </div>
        </div>

        {/* Hero Image/Video Placeholder */}
        <div
          className="mt-16 flow-root sm:mt-24 animate-fade-in-up"
          style={{ animationDelay: '0.6s' }}
        >
          <div className="relative rounded-2xl bg-gradient-to-br from-card/80 to-muted/50 p-4 ring-1 ring-inset ring-muted-foreground/20 backdrop-blur-sm shadow-large lg:rounded-3xl lg:p-6">
            <div className="aspect-video rounded-xl bg-gradient-to-br from-muted/70 to-muted/50 shadow-2xl ring-1 ring-muted-foreground/20 overflow-hidden">
              <div className="flex h-full items-center justify-center relative">
                <div className="text-center z-10">
                  <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-accent/20 backdrop-blur-sm border border-primary/20 animate-pulse-soft">
                    <Play className="h-10 w-10 text-primary" />
                  </div>
                  <P className="text-sm font-medium">Demo video placeholder</P>
                </div>
                {/* Shimmer effect overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced background decoration */}
      <div className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]">
        <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-primary via-accent to-primary/20 opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem] animate-gradient" />
      </div>
    </section>
  );
}
