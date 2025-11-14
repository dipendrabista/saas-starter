/**
 * SaaS Landing Page Layout
 * 
 * Modern SaaS landing page with hero, features, pricing, and CTA sections
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppFooter, AppSidebar } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { Check, ArrowRight, Zap, Shield, Globe, BarChart3, Star, Users, TrendingUp } from 'lucide-react';

export interface Feature {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  popular?: boolean;
  cta: string;
}

export interface SaaSLandingLayoutProps {
  children?: React.ReactNode;
  headerTitle?: string;
  headerLogo?: React.ReactNode;
  actions?: React.ReactNode;
  sidebarItems?: any[];
  features?: Feature[];
  pricingPlans?: PricingPlan[];
}

export const SaaSLandingLayout: React.FC<SaaSLandingLayoutProps> = ({
  children,
  headerTitle,
  headerLogo,
  actions,
  sidebarItems = [],
  features = [],
  pricingPlans = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();

  const defaultFeatures: Feature[] = [
    {
      id: '1',
      title: 'Lightning Fast',
      description: 'Built for speed and performance with cutting-edge technology',
      icon: <Zap className="h-6 w-6" />,
    },
    {
      id: '2',
      title: 'Secure & Reliable',
      description: 'Enterprise-grade security with 99.9% uptime guarantee',
      icon: <Shield className="h-6 w-6" />,
    },
    {
      id: '3',
      title: 'Global Scale',
      description: 'Deploy anywhere with our worldwide infrastructure',
      icon: <Globe className="h-6 w-6" />,
    },
    {
      id: '4',
      title: 'Advanced Analytics',
      description: 'Real-time insights and comprehensive reporting tools',
      icon: <BarChart3 className="h-6 w-6" />,
    },
    {
      id: '5',
      title: 'Easy Integration',
      description: 'Connect with 100+ popular tools and services',
      icon: <TrendingUp className="h-6 w-6" />,
    },
    {
      id: '6',
      title: '24/7 Support',
      description: 'Round-the-clock customer support when you need it',
      icon: <Users className="h-6 w-6" />,
    },
  ];

  const defaultPricingPlans: PricingPlan[] = [
    {
      id: '1',
      name: 'Starter',
      price: '$29',
      period: '/month',
      description: 'Perfect for individuals and small teams',
      features: ['Up to 5 users', '10GB storage', 'Basic features', 'Email support'],
      cta: 'Get Started',
    },
    {
      id: '2',
      name: 'Professional',
      price: '$99',
      period: '/month',
      description: 'Ideal for growing businesses',
      features: ['Up to 25 users', '100GB storage', 'Advanced features', 'Priority support', 'Custom integrations'],
      popular: true,
      cta: 'Start Free Trial',
    },
    {
      id: '3',
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      description: 'For large organizations with custom needs',
      features: ['Unlimited users', 'Unlimited storage', 'All features', 'Dedicated support', 'Custom SLA', 'On-premise option'],
      cta: 'Contact Sales',
    },
  ];

  const displayFeatures = features.length > 0 ? features : defaultFeatures;
  const displayPricing = pricingPlans.length > 0 ? pricingPlans : defaultPricingPlans;

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-gray-950">
      {/* Main Sidebar */}
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'SaaS Platform' }}
          variant={config.sidebar.mini ? 'mini' : config.sidebar.collapsed ? 'mini' : 'default'}
        />
      )}
      
      <div className="flex flex-col flex-1 overflow-hidden min-h-screen">
        {config.header.enabled && (
          <div className={cn(
            "bg-white dark:bg-gray-900",
            `border-b ${colors.border} dark:${colors.borderDark}`
          )}>
            <AppHeader 
              title={headerTitle || 'SaaS Platform'}
              logo={headerLogo}
              actions={
                <>
                  {actions}
                  <div className="flex items-center space-x-3">
                    <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100">
                      Sign In
                    </button>
                    <button className={`px-4 py-2 text-sm font-medium rounded-lg text-white ${colors.bg}`}>
                      Get Started
                    </button>
                  </div>
                </>
              } 
              showSidebarToggle={config.sidebar.enabled}
            />
          </div>
        )}

        <main className="flex-1 overflow-y-auto">
        {children || (
          <div>
            {/* Hero Section */}
            <section className="relative py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
              <div className="max-w-7xl mx-auto text-center">
                <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-sm font-medium mb-6">
                  <Star className="h-4 w-4 mr-2 fill-current" />
                  Trusted by 50,000+ companies worldwide
                </div>
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                  Build Something
                  <span className={cn(`block ${colors.text}`)}> Amazing Today</span>
                </h1>
                <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-6 sm:mb-8">
                  The all-in-one platform that helps you grow your business, manage your team, and scale to new heights.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                  <button className={`px-6 py-3 sm:px-8 sm:py-4 text-lg font-semibold rounded-lg text-white ${colors.bg} flex items-center space-x-2 hover:opacity-90 transition-opacity`}>
                    <span>Start Free Trial</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                  <button className="px-6 py-3 sm:px-8 sm:py-4 text-lg font-semibold rounded-lg border-2 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    Watch Demo
                  </button>
                </div>
                <div className="mt-8 sm:mt-10 lg:mt-12 flex flex-wrap items-center justify-center gap-4 sm:gap-6 lg:gap-8 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center space-x-2 whitespace-nowrap">
                    <Check className="h-5 w-5 text-green-500" />
                    <span>No credit card required</span>
                  </div>
                  <div className="flex items-center space-x-2 whitespace-nowrap">
                    <Check className="h-5 w-5 text-green-500" />
                    <span>14-day free trial</span>
                  </div>
                  <div className="flex items-center space-x-2 whitespace-nowrap">
                    <Check className="h-5 w-5 text-green-500" />
                    <span>Cancel anytime</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Features Section */}
            <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-950">
              <div className="max-w-7xl mx-auto">
                <div className="text-center mb-10 sm:mb-12 lg:mb-16">
                  <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                    Everything you need to succeed
                  </h2>
                  <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Powerful features designed to help you grow and manage your business efficiently
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {displayFeatures.map((feature) => (
                    <div
                      key={feature.id}
                      className="p-5 sm:p-6 rounded-xl border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow bg-white dark:bg-gray-900"
                    >
                      <div className={`inline-flex p-3 rounded-lg ${colors.bgLight} dark:${colors.bgDark} mb-4`}>
                        <div className={colors.text}>{feature.icon}</div>
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        {feature.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Pricing Section */}
            <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
              <div className="max-w-7xl mx-auto">
                <div className="text-center mb-10 sm:mb-12 lg:mb-16">
                  <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                    Simple, transparent pricing
                  </h2>
                  <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Choose the perfect plan for your needs. Upgrade or downgrade at any time.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                  {displayPricing.map((plan) => (
                    <div
                      key={plan.id}
                      className={cn(
                        "relative rounded-2xl border-2 p-6 sm:p-8 bg-white dark:bg-gray-800",
                        plan.popular
                          ? `border-${colors.border} shadow-xl`
                          : "border-gray-200 dark:border-gray-700"
                      )}
                    >
                      {plan.popular && (
                        <div className={`absolute -top-4 left-1/2 transform -translate-x-1/2 px-4 py-1 rounded-full text-xs font-semibold text-white ${colors.bg}`}>
                          Most Popular
                        </div>
                      )}
                      <div className="text-center mb-8">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                          {plan.name}
                        </h3>
                        <div className="flex items-baseline justify-center mb-2">
                          <span className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-gray-100">
                            {plan.price}
                          </span>
                          {plan.period && (
                            <span className="text-xl text-gray-600 dark:text-gray-400 ml-2">
                              {plan.period}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 dark:text-gray-400">
                          {plan.description}
                        </p>
                      </div>
                      <ul className="space-y-3 sm:space-y-4 mb-8">
                        {plan.features.map((feature, i) => (
                          <li key={i} className="flex items-start">
                            <Check className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <button
                        className={cn(
                          "w-full py-3 rounded-lg font-semibold transition-colors",
                          plan.popular
                            ? `text-white ${colors.bg} hover:opacity-90`
                            : "border-2 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800"
                        )}
                      >
                        {plan.cta}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600">
              <div className="max-w-4xl mx-auto text-center">
                <h2 className="text-4xl font-bold text-white mb-4">
                  Ready to get started?
                </h2>
                <p className="text-xl text-blue-100 mb-6 sm:mb-8">
                  Join thousands of satisfied customers and start your free trial today.
                </p>
                <button className="px-6 py-3 sm:px-8 sm:py-4 text-lg font-semibold rounded-lg bg-white text-blue-600 hover:bg-gray-100 transition-colors flex items-center space-x-2 mx-auto">
                  <span>Start Free Trial</span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </section>
          </div>
        )}
        </main>
        {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default SaaSLandingLayout;

