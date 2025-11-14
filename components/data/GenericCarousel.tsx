/**
 * Generic Carousel Component
 * 
 * A flexible carousel/slider component for images and content
 */

import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CarouselItem {
  id: string;
  content: React.ReactNode;
  thumbnail?: React.ReactNode;
}

export interface GenericCarouselProps {
  items: CarouselItem[];
  autoplay?: boolean;
  autoplayInterval?: number;
  showIndicators?: boolean;
  showArrows?: boolean;
  showThumbnails?: boolean;
  infinite?: boolean;
  slidesToShow?: number;
  slidesToScroll?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'cards';
  className?: string;
  onSlideChange?: (index: number) => void;
}

export const GenericCarousel: React.FC<GenericCarouselProps> = ({
  items,
  autoplay = false,
  autoplayInterval = 3000,
  showIndicators = true,
  showArrows = true,
  showThumbnails = false,
  infinite = false,
  slidesToShow = 1,
  slidesToScroll = 1,
  size = 'md',
  variant = 'default',
  className,
  onSlideChange,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const sizeClasses = {
    sm: {
      container: 'h-48',
      arrow: 'h-6 w-6',
      indicator: 'h-2 w-2',
    },
    md: {
      container: 'h-64',
      arrow: 'h-8 w-8',
      indicator: 'h-2.5 w-2.5',
    },
    lg: {
      container: 'h-96',
      arrow: 'h-10 w-10',
      indicator: 'h-3 w-3',
    },
  };

  const variantClasses = {
    default: 'rounded-lg',
    minimal: 'rounded-none',
    cards: 'rounded-xl shadow-lg',
  };

  useEffect(() => {
    if (autoplay && !isPaused && items.length > 0) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => {
          if (infinite) {
            return (prev + slidesToScroll) % items.length;
          }
          return prev < items.length - slidesToScroll 
            ? prev + slidesToScroll 
            : 0;
        });
      }, autoplayInterval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [autoplay, autoplayInterval, infinite, isPaused, items.length, slidesToScroll]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    onSlideChange?.(index);
  };

  const goToPrevious = () => {
    const newIndex = infinite 
      ? (currentIndex - slidesToScroll + items.length) % items.length
      : Math.max(0, currentIndex - slidesToScroll);
    goToSlide(newIndex);
  };

  const goToNext = () => {
    const newIndex = infinite 
      ? (currentIndex + slidesToScroll) % items.length
      : Math.min(items.length - slidesToScroll, currentIndex + slidesToScroll);
    goToSlide(newIndex);
  };

  const handleMouseEnter = () => setIsPaused(true);
  const handleMouseLeave = () => setIsPaused(false);

  return (
    <div
      className={cn('relative w-full', className)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Main Carousel */}
      <div className={cn('relative overflow-hidden', sizeClasses[size].container, variantClasses[variant])}>
        <div
          className="flex transition-transform duration-500 ease-in-out h-full"
          style={{
            transform: `translateX(-${currentIndex * (100 / slidesToShow)}%)`,
            width: `${(items.length / slidesToShow) * 100}%`,
          }}
        >
          {items.map((item, index) => (
            <div
              key={item.id}
              className="flex-shrink-0"
              style={{ width: `${100 / (items.length / slidesToShow)}%` }}
            >
              <div className="h-full w-full p-2">
                {item.content}
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        {showArrows && items.length > slidesToShow && (
          <>
            <button
              onClick={goToPrevious}
              className={cn(
                'absolute left-2 top-1/2 transform -translate-y-1/2',
                'bg-white/80 hover:bg-white rounded-full p-2 shadow-lg',
                'transition-all duration-200',
                sizeClasses[size].arrow,
                'flex items-center justify-center'
              )}
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-full w-full" />
            </button>
            <button
              onClick={goToNext}
              className={cn(
                'absolute right-2 top-1/2 transform -translate-y-1/2',
                'bg-white/80 hover:bg-white rounded-full p-2 shadow-lg',
                'transition-all duration-200',
                sizeClasses[size].arrow,
                'flex items-center justify-center'
              )}
              aria-label="Next slide"
            >
              <ChevronRight className="h-full w-full" />
            </button>
          </>
        )}
      </div>

      {/* Indicators */}
      {showIndicators && (
        <div className="flex justify-center space-x-2 mt-4">
          {Array.from({ length: Math.ceil(items.length / slidesToShow) }, (_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index * slidesToShow)}
              className={cn(
                'rounded-full transition-all duration-200',
                sizeClasses[size].indicator,
                currentIndex >= index * slidesToShow && currentIndex < (index + 1) * slidesToShow
                  ? 'bg-blue-600 w-8'
                  : 'bg-gray-300 hover:bg-gray-400'
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Thumbnails */}
      {showThumbnails && (
        <div className="flex space-x-2 mt-4 overflow-x-auto">
          {items.map((item, index) => (
            <button
              key={item.id}
              onClick={() => goToSlide(index)}
              className={cn(
                'flex-shrink-0 rounded-md overflow-hidden transition-all duration-200',
                'border-2',
                currentIndex === index
                  ? 'border-blue-600 ring-2 ring-blue-300'
                  : 'border-gray-200 hover:border-gray-300'
              )}
            >
              {item.thumbnail || item.content}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default GenericCarousel;
