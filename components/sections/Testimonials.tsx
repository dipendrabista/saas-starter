import { Card, CardContent } from '@/components/common/Card';
import { H2, P } from '@/components/common/Typography';
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { Star } from 'lucide-react';

const testimonials = [
  {
    name: 'Sarah Johnson',
    role: 'Founder, TechStart',
    avatar: '/avatars/sarah.jpg',
    content:
      'This SaaS starter saved us months of development time. The code quality is excellent and the documentation is comprehensive.',
    rating: 5,
  },
  {
    name: 'Michael Chen',
    role: 'CTO, InnovateCorp',
    avatar: '/avatars/michael.jpg',
    content:
      'The authentication system and database setup were exactly what we needed. We were able to focus on our core features from day one.',
    rating: 5,
  },
  {
    name: 'Emily Rodriguez',
    role: 'Product Manager, ScaleUp',
    avatar: '/avatars/emily.jpg',
    content:
      'The TypeScript integration and component library made our development process so much smoother. Highly recommended!',
    rating: 5,
  },
  {
    name: 'David Kim',
    role: 'Full Stack Developer',
    avatar: '/avatars/david.jpg',
    content:
      'Clean, well-structured code that follows best practices. The Docker setup made deployment a breeze.',
    rating: 5,
  },
  {
    name: 'Lisa Wang',
    role: 'Startup Founder',
    avatar: '/avatars/lisa.jpg',
    content:
      'Perfect balance of features and simplicity. We launched our MVP in just 2 weeks using this starter.',
    rating: 5,
  },
  {
    name: 'Alex Thompson',
    role: 'Lead Developer',
    avatar: '/avatars/alex.jpg',
    content:
      'The performance optimizations and SEO setup were impressive. Our app loads fast and ranks well in search.',
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section className="bg-muted/30 py-24 md:py-32">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <H2 className="sm:text-4xl">Loved by developers worldwide</H2>
          <P className="mt-6 text-lg">
            See what developers are saying about our SaaS starter kit.
          </P>
        </div>

        <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              className="relative group hover:shadow-large transition-all duration-300 ease-out hover:-translate-y-2 animate-fade-in-up"
              style={{ animationDelay: `${index * 0.1}s` }}
              hover
            >
              <CardContent className="p-6">
                <div className="mb-4 flex items-center space-x-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-yellow-400 text-yellow-400 group-hover:scale-110 transition-transform duration-200"
                      style={{ animationDelay: `${i * 0.1}s` }}
                    />
                  ))}
                </div>

                <blockquote className="mb-6 text-foreground relative">
                  <span className="text-4xl text-primary/30 absolute -top-2 -left-2">
                    "
                  </span>
                  {testimonial.content}
                  <span className="text-4xl text-primary/30 absolute -bottom-4 -right-2">
                    "
                  </span>
                </blockquote>

                <div className="flex items-center space-x-3">
                  <Avatar className="h-12 w-12 ring-2 ring-primary/30 group-hover:ring-primary/50 transition-all duration-300">
                    <AvatarImage
                      src={testimonial.avatar}
                      alt={testimonial.name}
                    />
                    <AvatarFallback className="bg-gradient-to-br from-primary/30 to-accent/30">
                      {testimonial.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </CardContent>
              {/* Hover effect overlay */}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
