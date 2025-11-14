/**
 * Generic Pricing Table Component
 * 
 * A flexible pricing table component for SaaS products
 */

import React from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PricingFeature {
  name: string;
  included?: boolean;
  description?: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  currency?: string;
  period?: 'month' | 'year' | 'lifetime';
  description?: string;
  features: PricingFeature[];
  popular?: boolean;
  ctaText?: string;
  ctaAction?: () => void;
  badge?: string;
}

export interface GenericPricingTableProps {
  plans: PricingPlan[];
  columns?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'cards' | 'minimal';
  showFeatures?: boolean;
  showCTA?: boolean;
  className?: string;
}

export const GenericPricingTable: React.FC<GenericPricingTableProps> = ({
  plans,
  columns = 3,
  size = 'md',
  variant = 'default',
  showFeatures = true,
  showCTA = true,
  className,
}) => {
  const sizeClasses = {
    sm: {
      card: 'p-4',
      title: 'text-lg',
      price: 'text-2xl',
      feature: 'text-sm',
    },
    md: {
      card: 'p-6',
      title: 'text-xl',
      price: 'text-3xl',
      feature: 'text-base',
    },
    lg: {
      card: 'p-8',
      title: 'text-2xl',
      price: 'text-4xl',
      feature: 'text-lg',
    },
  };

  const variantClasses = {
    default: 'border border-gray-200 rounded-lg shadow-sm',
    cards: 'border-2 border-gray-200 rounded-xl shadow-lg',
    minimal: 'border-0 bg-transparent',
  };

  const formatPrice = (price: number, currency: string = '$') => {
    return `${currency}${price.toFixed(2)}`;
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          'grid gap-6',
          columns === 2 && 'grid-cols-1 md:grid-cols-2',
          columns === 3 && 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
          columns === 4 && 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
        )}
      >
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={cn(
              'relative flex flex-col',
              sizeClasses[size].card,
              variantClasses[variant],
              plan.popular && 'border-blue-500 ring-2 ring-blue-300',
              plan.popular && variant === 'cards' && 'scale-105 z-10'
            )}
          >
            {plan.badge && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-blue-600 text-white text-xs font-medium px-3 py-1 rounded-full">
                  {plan.badge}
                </span>
              </div>
            )}

            <div className="text-center mb-6">
              <h3 className={cn('font-bold mb-2', sizeClasses[size].title)}>
                {plan.name}
              </h3>
              {plan.description && (
                <p className="text-gray-600 text-sm mb-4">{plan.description}</p>
              )}
              <div className="mb-4">
                <span className={cn('font-bold', sizeClasses[size].price)}>
                  {formatPrice(plan.price, plan.currency)}
                </span>
                {plan.period && (
                  <span className="text-gray-600 text-sm ml-1">/{plan.period}</span>
                )}
              </div>
            </div>

            {showCTA && (
              <button
                onClick={plan.ctaAction}
                className={cn(
                  'w-full py-2 px-4 rounded-md font-medium transition-colors mb-6',
                  plan.popular
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                {plan.ctaText || 'Get Started'}
              </button>
            )}

            {showFeatures && plan.features.length > 0 && (
              <ul className="space-y-3 flex-1">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    {feature.included === false ? (
                      <X className="h-5 w-5 text-gray-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    )}
                    <div className={cn('flex-1', sizeClasses[size].feature)}>
                      <span className={feature.included === false ? 'text-gray-400 line-through' : 'text-gray-700'}>
                        {feature.name}
                      </span>
                      {feature.description && (
                        <p className="text-gray-500 text-sm mt-1">{feature.description}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default GenericPricingTable;
