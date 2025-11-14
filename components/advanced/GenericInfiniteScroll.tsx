/**
 * Generic Infinite Scroll Component
 * 
 * An infinite scroll component with intersection observer
 */

import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericInfiniteScrollProps {
  children: React.ReactNode;
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
  threshold?: number;
  loader?: React.ReactNode;
  endMessage?: React.ReactNode;
  className?: string;
}

export const GenericInfiniteScroll: React.FC<GenericInfiniteScrollProps> = ({
  children,
  hasMore,
  isLoading,
  onLoadMore,
  threshold = 0.1,
  loader,
  endMessage,
  className,
}) => {
  const observerRef = useRef<HTMLDivElement>(null);
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsIntersecting(entry.isIntersecting);

        if (entry.isIntersecting && hasMore && !isLoading) {
          onLoadMore();
        }
      },
      { threshold }
    );

    const currentObserver = observerRef.current;
    if (currentObserver) {
      observer.observe(currentObserver);
    }

    return () => {
      if (currentObserver) {
        observer.unobserve(currentObserver);
      }
    };
  }, [hasMore, isLoading, onLoadMore, threshold]);

  return (
    <div className={cn('w-full', className)}>
      {children}
      
      <div ref={observerRef} className="h-10 flex items-center justify-center">
        {isLoading && (
          <div className="flex items-center space-x-2 text-gray-500">
            {loader || (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Loading...</span>
              </>
            )}
          </div>
        )}
        
        {!hasMore && !isLoading && endMessage && (
          <div className="text-center text-gray-500 py-4">
            {endMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default GenericInfiniteScroll;
