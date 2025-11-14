/**
 * Generic Vertical Timeline Component
 * 
 * A vertical timeline component for events
 */

import React from 'react';
import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  date?: string;
  status?: 'completed' | 'active' | 'pending';
  icon?: React.ReactNode;
  color?: string;
}

export interface GenericTimelineVerticalProps {
  items: TimelineItem[];
  variant?: 'default' | 'minimal' | 'modern';
  size?: 'sm' | 'md' | 'lg';
  showConnector?: boolean;
  className?: string;
}

export const GenericTimelineVertical: React.FC<GenericTimelineVerticalProps> = ({
  items,
  variant = 'default',
  size = 'md',
  showConnector = true,
  className,
}) => {
  const sizeClasses = {
    sm: {
      dot: 'h-4 w-4',
      line: 'w-0.5',
      title: 'text-sm',
      description: 'text-xs',
      date: 'text-xs',
    },
    md: {
      dot: 'h-6 w-6',
      line: 'w-0.5',
      title: 'text-base',
      description: 'text-sm',
      date: 'text-sm',
    },
    lg: {
      dot: 'h-8 w-8',
      line: 'w-1',
      title: 'text-lg',
      description: 'text-base',
      date: 'text-base',
    },
  };

  const getStatusIcon = (item: TimelineItem) => {
    if (item.icon) return item.icon;
    
    switch (item.status) {
      case 'completed':
        return <CheckCircle2 className="h-full w-full" />;
      case 'active':
        return <Circle className="h-full w-full" />;
      default:
        return <Clock className="h-full w-full" />;
    }
  };

  const getStatusColor = (item: TimelineItem) => {
    if (item.color) return item.color;
    
    switch (item.status) {
      case 'completed':
        return 'bg-green-500 text-white border-green-600';
      case 'active':
        return 'bg-blue-500 text-white border-blue-600 ring-4 ring-blue-200';
      default:
        return 'bg-gray-300 text-gray-600 border-gray-400';
    }
  };

  return (
    <div className={cn('relative', className)}>
      {items.map((item, index) => (
        <div key={item.id} className="relative flex items-start space-x-4 pb-8 last:pb-0">
          {/* Timeline Line */}
          {showConnector && index < items.length - 1 && (
            <div
              className={cn(
                'absolute left-3 top-6 bg-gray-300',
                sizeClasses[size].line
              )}
              style={{ height: 'calc(100% - 1.5rem)' }}
            />
          )}

          {/* Timeline Dot */}
          <div className="relative z-10 flex-shrink-0">
            <div
              className={cn(
                'flex items-center justify-center rounded-full border-2 transition-all duration-200',
                sizeClasses[size].dot,
                getStatusColor(item)
              )}
            >
              {getStatusIcon(item)}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 pt-1">
            <div className="flex items-start justify-between mb-1">
              <h3 className={cn('font-semibold text-gray-900', sizeClasses[size].title)}>
                {item.title}
              </h3>
              {item.date && (
                <span className={cn('text-gray-500 ml-4 whitespace-nowrap', sizeClasses[size].date)}>
                  {item.date}
                </span>
              )}
            </div>
            {item.description && (
              <p className={cn('text-gray-600', sizeClasses[size].description)}>
                {item.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default GenericTimelineVertical;
