/**
 * Enhanced Testimonials Component
 *
 * Database-driven testimonials with real-time data and management capabilities
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/common/Card';
import { H2, P } from '@/components/common/Typography';
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { Star, RefreshCw, MessageCircle } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { cn } from '@/lib/utils';
import { useTenant } from '@/hooks/useTenant';
import { logger } from '@/lib/logger';

interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar: string | null;
  content: string;
  rating: number;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TestimonialStats {
  total: number;
  averageRating: number;
  verified: number;
  recent: number;
}

export function EnhancedTestimonials() {
  const { tenant } = useTenant();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [stats, setStats] = useState<TestimonialStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [displayCount, setDisplayCount] = useState(6);

  // Fetch testimonials from API
  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        limit: displayCount.toString(),
        tenantId: tenant?.id || '',
      });

      const response = await fetch(`/api/testimonials?${params}`);
      const result = await response.json();

      if (result.success) {
        setTestimonials(result.data);
        setStats(result.stats);
      } else {
        setError(result.error || 'Failed to fetch testimonials');
      }
    } catch (err) {
      setError('Failed to fetch testimonials');
      logger.error('Error fetching testimonials:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, [displayCount, tenant?.id]);

  // Format rating display
  const formatRating = (rating: number) => {
    return rating.toFixed(1);
  };

  // Generate fallback initials
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  // Render loading state
  if (loading) {
    return (
      <section className="bg-muted/30 py-24 md:py-32">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <H2 className="sm:text-4xl">Loved by developers worldwide</H2>
            <P className="mt-6 text-lg">
              See what developers are saying about our SaaS starter kit.
            </P>
          </div>

          <div className="mx-auto mt-26 grid max-w-2xl grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-3">
            {[...Array(6)].map((_, index) => (
              <Card key={index} className="relative group animate-pulse">
                <CardContent className="p-6">
                  <div className="mb-4 flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-4 w-4 bg-muted rounded" />
                    ))}
                  </div>
                  <div className="mb-6 space-y-2">
                    <div className="h-4 bg-muted rounded w-full" />
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="h-12 w-12 bg-muted rounded-full" />
                    <div className="space-y-2">
                      <div className="h-4 bg-muted rounded w-24" />
                      <div className="h-3 bg-muted rounded w-32" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Render error state
  if (error) {
    return (
      <section className="bg-muted/30 py-24 md:py-32">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <H2 className="sm:text-4xl">Loved by developers worldwide</H2>
            <P className="mt-6 text-lg">
              See what developers are saying about our SaaS starter kit.
            </P>
          </div>

          <div className="mx-auto mt-26 max-w-md">
            <Card>
              <CardContent className="p-6 text-center">
                <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">{error}</p>
                <Button variant="outline" onClick={fetchTestimonials}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retry
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    );
  }

  // Render empty state
  if (testimonials.length === 0) {
    return (
      <section className="bg-muted/30 py-24 md:py-32">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <H2 className="sm:text-4xl">Loved by developers worldwide</H2>
            <P className="mt-6 text-lg">
              See what developers are saying about our SaaS starter kit.
            </P>
          </div>

          <div className="mx-auto mt-26 max-w-md">
            <Card>
              <CardContent className="p-6 text-center">
                <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No testimonials available yet. Be the first to share your
                  experience!
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-muted/30 py-24 md:py-32">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <H2 className="sm:text-4xl">Loved by developers worldwide</H2>
          <P className="mt-6 text-lg">
            See what developers are saying about our SaaS starter kit.
          </P>

          {/* Stats */}
          {stats && (
            <div className="mt-8 flex justify-center space-x-8 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>{formatRating(stats.averageRating)} average rating</span>
              </div>
              <div>{stats.total} testimonials</div>
              <div>{stats.verified} verified</div>
            </div>
          )}
        </div>

        <div className="mx-auto mt-26 grid max-w-2xl grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <Card
              key={testimonial.id}
              className={cn(
                'relative group hover:shadow-large transition-all duration-300 ease-out hover:-translate-y-2 animate-fade-in-up',
                !testimonial.isActive && 'opacity-60'
              )}
              style={{ animationDelay: `${index * 0.1}s` }}
              hover
            >
              <CardContent className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-yellow-400 text-yellow-400 group-hover:scale-110 transition-transform duration-200"
                        style={{ animationDelay: `${i * 0.1}s` }}
                      />
                    ))}
                  </div>
                  {testimonial.isVerified && (
                    <div className="text-xs text-green-600 dark:text-green-400 font-medium">
                      ✓ Verified
                    </div>
                  )}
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
                      src={testimonial.avatar || undefined}
                      alt={testimonial.name}
                    />
                    <AvatarFallback className="bg-gradient-to-br from-primary/30 to-accent/30">
                      {getInitials(testimonial.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role}
                      {testimonial.company && `, ${testimonial.company}`}
                    </div>
                  </div>
                </div>
              </CardContent>

              {/* Hover effect overlay */}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </Card>
          ))}
        </div>

        {/* Load more button */}
        {testimonials.length >= displayCount && (
          <div className="mt-22 text-center">
            <Button
              variant="outline"
              onClick={() => setDisplayCount((prev) => prev + 6)}
            >
              Load More Testimonials
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
