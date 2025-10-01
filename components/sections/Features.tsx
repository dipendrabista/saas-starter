import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { H2, P } from '@/components/common/Typography';
import {
  Zap,
  Shield,
  Smartphone,
  BarChart3,
  Users,
  Globe,
  Code,
  Database,
  Lock,
  Rocket,
} from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Lightning Fast',
    description:
      'Built with Next.js 14 and optimized for performance with automatic code splitting and image optimization.',
  },
  {
    icon: Shield,
    title: 'Secure by Default',
    description:
      'Enterprise-grade security with JWT authentication, CSRF protection, and secure session management.',
  },
  {
    icon: Smartphone,
    title: 'Mobile First',
    description:
      'Responsive design that works perfectly on all devices with Tailwind CSS and modern CSS Grid.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Ready',
    description:
      'Built-in analytics dashboard with charts and metrics to track your application performance.',
  },
  {
    icon: Users,
    title: 'User Management',
    description:
      'Complete user management system with roles, permissions, and profile management.',
  },
  {
    icon: Globe,
    title: 'SEO Optimized',
    description:
      'Server-side rendering and meta tags optimization for better search engine visibility.',
  },
  {
    icon: Code,
    title: 'TypeScript',
    description:
      'Full TypeScript support with strict type checking and excellent developer experience.',
  },
  {
    icon: Database,
    title: 'Database Ready',
    description:
      'Prisma ORM with PostgreSQL support, migrations, and database seeding included.',
  },
  {
    icon: Lock,
    title: 'OAuth Integration',
    description:
      'Ready-to-use OAuth providers including Google, GitHub, and more with NextAuth.js.',
  },
  {
    icon: Rocket,
    title: 'Deploy Ready',
    description:
      'Docker configuration and deployment scripts for Vercel, AWS, and other platforms.',
  },
];

export function Features() {
  return (
    <section className="bg-muted/30 py-24 md:py-32">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <H2 className="sm:text-4xl">
            Everything you need to build your SaaS
          </H2>
          <P className="mt-6 text-lg">
            Our starter kit includes all the essential features and tools you
            need to launch your SaaS application quickly and efficiently.
          </P>
        </div>

        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
            {features.map((feature, index) => (
              <Card
                key={feature.title}
                className="relative group hover:shadow-large transition-all duration-300 ease-out hover:-translate-y-2 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
                hover
              >
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/30 to-accent/30 shadow-soft group-hover:shadow-glow transition-all duration-300 group-hover:scale-110">
                      <feature.icon className="h-6 w-6 text-primary group-hover:rotate-12 transition-transform duration-300" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
                {/* Hover effect overlay */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              </Card>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
