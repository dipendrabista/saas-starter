/**
 * Generic Scroll To Top Component
 * 
 * A button that scrolls to the top of the page
 */

import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericScrollToTopProps {
  threshold?: number; // Scroll position to show button
  smooth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'floating' | 'minimal';
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  showOnHover?: boolean;
  className?: string;
  onScroll?: (isVisible: boolean) => void;
}

export const GenericScrollToTop: React.FC<GenericScrollToTopProps> = ({
  threshold = 300,
  smooth = true,
  size = 'md',
  variant = 'floating',
  position = 'bottom-right',
  showOnHover = false,
  className,
  onScroll,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const sizeClasses = {
    sm: {
      button: 'h-10 w-10',
      icon: 'h-4 w-4',
    },
    md: {
      button: 'h-12 w-12',
      icon: 'h-5 w-5',
    },
    lg: {
      button: 'h-14 w-14',
      icon: 'h-6 w-6',
    },
  };

  const variantClasses = {
    default: 'bg-gray-800 text-white hover:bg-gray-900 shadow-lg',
    floating: 'bg-blue-600 text-white hover:bg-blue-700 shadow-xl',
    minimal: 'bg-white text-gray-600 hover:text-gray-900 border border-gray-300 hover:border-gray-400',
  };

  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'bottom-center': 'bottom-6 left-1/2 transform -translate-x-1/2',
  };

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const visible = scrollTop > threshold;
      setIsVisible(visible);
      onScroll?.(visible);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold, onScroll]);

  const scrollToTop = () => {
    if (smooth) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    } else {
      window.scrollTo(0, 0);
    }
  };

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'fixed z-50 rounded-full transition-all duration-300',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        'hover:scale-110 active:scale-95',
        sizeClasses[size].button,
        variantClasses[variant],
        positionClasses[position],
        showOnHover && !isHovered && 'opacity-0',
        showOnHover && isHovered && 'opacity-100',
        className
      )}
      aria-label="Scroll to top"
    >
      <ArrowUp className={cn(
        'mx-auto',
        sizeClasses[size].icon
      )} />
    </button>
  );
};

export default GenericScrollToTop;
