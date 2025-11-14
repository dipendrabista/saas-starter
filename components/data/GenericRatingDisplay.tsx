/**
 * Generic Rating Display Component
 * 
 * Rating display component with stars and statistics
 */

import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface RatingDistribution {
  stars: number;
  count: number;
  percentage: number;
}

export interface GenericRatingDisplayProps {
  rating: number;
  totalRatings?: number;
  maxRating?: number;
  showStars?: boolean;
  showNumber?: boolean;
  showDistribution?: boolean;
  distribution?: RatingDistribution[];
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'compact' | 'detailed';
  className?: string;
}

export const GenericRatingDisplay: React.FC<GenericRatingDisplayProps> = ({
  rating,
  totalRatings,
  maxRating = 5,
  showStars = true,
  showNumber = true,
  showDistribution = false,
  distribution,
  size = 'md',
  variant = 'default',
  className,
}) => {
  const sizeClasses = {
    sm: {
      star: 'h-3 w-3',
      text: 'text-xs',
      number: 'text-sm',
    },
    md: {
      star: 'h-4 w-4',
      text: 'text-sm',
      number: 'text-base',
    },
    lg: {
      star: 'h-5 w-5',
      text: 'text-base',
      number: 'text-lg',
    },
  };

  const renderStars = () => {
    return Array.from({ length: maxRating }, (_, index) => {
      const starValue = index + 1;
      const filled = starValue <= Math.round(rating);
      const halfFilled = starValue - 0.5 <= rating && starValue > rating;

      return (
        <Star
          key={index}
          className={cn(
            sizeClasses[size].star,
            filled || halfFilled ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
          )}
        />
      );
    });
  };

  if (variant === 'compact') {
    return (
      <div className={cn('inline-flex items-center space-x-1', className)}>
        {showNumber && (
          <span className={cn('font-semibold', sizeClasses[size].number)}>
            {rating.toFixed(1)}
          </span>
        )}
        {showStars && <div className="flex items-center">{renderStars()}</div>}
      </div>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className={cn('space-y-3', className)}>
        <div className="flex items-center space-x-4">
          {showNumber && (
            <div className="text-3xl font-bold text-gray-900">
              {rating.toFixed(1)}
            </div>
          )}
          <div className="space-y-1">
            {showStars && <div className="flex items-center">{renderStars()}</div>}
            {totalRatings && (
              <div className={cn('text-gray-600', sizeClasses[size].text)}>
                {totalRatings} {totalRatings === 1 ? 'rating' : 'ratings'}
              </div>
            )}
          </div>
        </div>

        {showDistribution && distribution && (
          <div className="space-y-2">
            {distribution
              .sort((a, b) => b.stars - a.stars)
              .map((dist) => (
                <div key={dist.stars} className="flex items-center space-x-2">
                  <span className={cn('text-gray-600 w-8', sizeClasses[size].text)}>
                    {dist.stars}
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-400 h-2 rounded-full"
                      style={{ width: `${dist.percentage}%` }}
                    />
                  </div>
                  <span className={cn('text-gray-600 w-12 text-right', sizeClasses[size].text)}>
                    {dist.count}
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>
    );
  }

  // Default variant
  return (
    <div className={cn('flex items-center space-x-2', className)}>
      {showStars && <div className="flex items-center">{renderStars()}</div>}
      {showNumber && (
        <span className={cn('font-semibold', sizeClasses[size].number)}>
          {rating.toFixed(1)}
        </span>
      )}
      {totalRatings && (
        <span className={cn('text-gray-500', sizeClasses[size].text)}>
          ({totalRatings})
        </span>
      )}
    </div>
  );
};

export default GenericRatingDisplay;
