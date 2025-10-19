/**
 * Enhanced Features Component
 *
 * Database-driven features with real-time data and management capabilities
 */

'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { H2, P } from '@/components/common/Typography';
import { Button } from '@/components/common/Button';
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
  RefreshCw,
  Star,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTenant } from '@/hooks/useTenant';
import { logger } from '@/lib/logger';

interface Feature {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  isActive: boolean;
  isPopular: boolean;
  sortOrder: number;
  metadata: string | null;
  createdAt: string;
  updatedAt: string;
}

interface FeatureStats {
  total: number;
  active: number;
  popular: number;
  categories: number;
}

// Icon mapping
const iconMap: Record<string, React.ComponentType<any>> = {
  zap: Zap,
  shield: Shield,
  smartphone: Smartphone,
  'bar-chart-3': BarChart3,
  users: Users,
  globe: Globe,
  code: Code,
  database: Database,
  lock: Lock,
  rocket: Rocket,
};

export function EnhancedFeatures() {
  const { tenant } = useTenant();
  const [features, setFeatures] = useState<Feature[]>([]);
  const [stats, setStats] = useState<FeatureStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Fetch features from API
  const fetchFeatures = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        tenantId: tenant?.id || '',
        category: selectedCategory,
      });

      const response = await fetch(`/api/features?${params}`);
      const result = await response.json();

      if (result.success) {
        setFeatures(result.data);
        setStats(result.stats);
      } else {
        setError(result.error || 'Failed to fetch features');
      }
    } catch (err) {
      setError('Failed to fetch features');
      logger.error('Error fetching features:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeatures();
  }, [selectedCategory, tenant?.id]);

  // Get unique categories
  const categories = [
    'all',
    ...Array.from(new Set(features.map((f) => f.category))),
  ];

  // Render icon component
  const renderIcon = (iconName: string) => {
    const IconComponent = iconMap[iconName] || Code;
    return <IconComponent className="h-6 w-6" />;
  };

  // Render loading state
  if (loading) {
    return (
      <section className="py-24 md:py-32">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <H2 className="sm:text-4xl">Everything you need to succeed</H2>
            <P className="mt-6 text-lg">
              Powerful features designed to help you build and scale your SaaS
              application.
            </P>
          </div>

          <div className="mx-auto mt-26 grid max-w-2xl grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-3">
            {[...Array(6)].map((_, index) => (
              <Card key={index} className="relative group animate-pulse">
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className="h-6 w-6 bg-muted rounded" />
                    <div className="h-6 bg-muted rounded w-32" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-full" />
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-1/2" />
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
      <section className="py-24 md:py-32">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <H2 className="sm:text-4xl">Everything you need to succeed</H2>
            <P className="mt-6 text-lg">
              Powerful features designed to help you build and scale your SaaS
              application.
            </P>
          </div>

          <div className="mx-auto mt-26 max-w-md">
            <Card>
              <CardContent className="p-6 text-center">
                <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">{error}</p>
                <Button variant="outline" onClick={fetchFeatures}>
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
  if (features.length === 0) {
    return (
      <section className="py-24 md:py-32">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <H2 className="sm:text-4xl">Everything you need to succeed</H2>
            <P className="mt-6 text-lg">
              Powerful features designed to help you build and scale your SaaS
              application.
            </P>
          </div>

          <div className="mx-auto mt-26 max-w-md">
            <Card>
              <CardContent className="p-6 text-center">
                <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No features available yet. Check back soon!
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 md:py-32">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <H2 className="sm:text-4xl">Everything you need to succeed</H2>
          <P className="mt-6 text-lg">
            Powerful features designed to help you build and scale your SaaS
            application.
          </P>

          {/* Stats */}
          {stats && (
            <div className="mt-8 flex justify-center space-x-8 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>{stats.active} active features</span>
              </div>
              <div>{stats.total} total features</div>
              <div>{stats.categories} categories</div>
            </div>
          )}
        </div>

        {/* Category Filter */}
        {categories.length > 1 && (
          <div className="mt-22 flex justify-center">
            <div className="flex space-x-2 p-1 bg-muted rounded-lg">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="capitalize"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div className="mx-auto mt-26 grid max-w-2xl grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-3">
          {features
            .filter(
              (feature) =>
                selectedCategory === 'all' ||
                feature.category === selectedCategory
            )
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((feature, index) => (
              <Card
                key={feature.id}
                className={cn(
                  'relative group hover:shadow-large transition-all duration-300 ease-out hover:-translate-y-2 animate-fade-in-up',
                  feature.isPopular && 'ring-2 ring-primary/20',
                  !feature.isActive && 'opacity-60'
                )}
                style={{ animationDelay: `${index * 0.1}s` }}
                hover
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors duration-200">
                        {renderIcon(feature.icon)}
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          {feature.title}
                        </CardTitle>
                        {feature.isPopular && (
                          <div className="text-xs text-primary font-medium">
                            Popular
                          </div>
                        )}
                      </div>
                    </div>
                    {!feature.isActive && (
                      <div className="text-xs text-muted-foreground">
                        Coming Soon
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    {feature.description}
                  </CardDescription>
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
