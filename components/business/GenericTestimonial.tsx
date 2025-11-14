/**
 * Generic Testimonial Component
 * 
 * A flexible testimonial/customer review component
 */

import React from 'react';
import { Star, Quote } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TestimonialItem {
  id: string;
  name: string;
  role?: string;
  company?: string;
  avatar?: string;
  rating?: number;
  quote: string;
  date?: string;
}

export interface GenericTestimonialProps {
  testimonials: TestimonialItem[];
  columns?: number;
  showRating?: boolean;
  showAvatar?: boolean;
  showQuoteIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'cards' | 'minimal' | 'quote';
  className?: string;
}

export const GenericTestimonial: React.FC<GenericTestimonialProps> = ({
  testimonials,
  columns = 3,
  showRating = true,
  showAvatar = true,
  showQuoteIcon = true,
  size = 'md',
  variant = 'default',
  className,
}) => {
  const sizeClasses = {
    sm: {
      card: 'p-4',
      quote: 'text-sm',
      name: 'text-sm',
      role: 'text-xs',
    },
    md: {
      card: 'p-6',
      quote: 'text-base',
      name: 'text-base',
      role: 'text-sm',
    },
    lg: {
      card: 'p-8',
      quote: 'text-lg',
      name: 'text-lg',
      role: 'text-base',
    },
  };

  const variantClasses = {
    default: 'bg-white border border-gray-200 rounded-lg shadow-sm',
    cards: 'bg-white border border-gray-200 rounded-xl shadow-lg',
    minimal: 'bg-transparent border-0',
    quote: 'bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-100 rounded-lg',
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={cn(
          'h-4 w-4',
          i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
        )}
      />
    ));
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
        {testimonials.map((testimonial) => (
          <div
            key={testimonial.id}
            className={cn(sizeClasses[size].card, variantClasses[variant])}
          >
            {showQuoteIcon && variant === 'quote' && (
              <Quote className="h-8 w-8 text-blue-400 mb-4" />
            )}

            {showRating && testimonial.rating && (
              <div className="flex items-center space-x-1 mb-4">
                {renderStars(testimonial.rating)}
              </div>
            )}

            <p className={cn('text-gray-700 mb-6 italic', sizeClasses[size].quote)}>
              "{testimonial.quote}"
            </p>

            <div className="flex items-center space-x-3">
              {showAvatar && testimonial.avatar && (
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
              )}
              
              {!testimonial.avatar && showAvatar && (
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                  {testimonial.name.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="flex-1">
                <div className={cn('font-medium text-gray-900', sizeClasses[size].name)}>
                  {testimonial.name}
                </div>
                {(testimonial.role || testimonial.company) && (
                  <div className={cn('text-gray-600', sizeClasses[size].role)}>
                    {testimonial.role}
                    {testimonial.role && testimonial.company && ' at '}
                    {testimonial.company}
                  </div>
                )}
                {testimonial.date && (
                  <div className={cn('text-gray-500 mt-1', sizeClasses[size].role)}>
                    {testimonial.date}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GenericTestimonial;
