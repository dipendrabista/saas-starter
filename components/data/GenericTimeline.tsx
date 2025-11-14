'use client';

import React from 'react';
import { CheckCircle, Clock, AlertCircle, XCircle, Plus, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  timestamp?: string;
  status?: 'completed' | 'current' | 'upcoming' | 'error' | 'warning';
  icon?: React.ReactNode;
  color?: string;
  data?: any;
}

export interface GenericTimelineProps {
  items: TimelineItem[];
  orientation?: 'vertical' | 'horizontal';
  variant?: 'default' | 'compact' | 'detailed';
  showConnectors?: boolean;
  showIcons?: boolean;
  showTimestamps?: boolean;
  className?: string;
  onItemClick?: (item: TimelineItem) => void;
}

export default function GenericTimeline({
  items,
  orientation = 'vertical',
  variant = 'default',
  showConnectors = true,
  showIcons = true,
  showTimestamps = true,
  className,
  onItemClick
}: GenericTimelineProps) {
  const getStatusIcon = (status: TimelineItem['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'current':
        return <Clock className="h-5 w-5 text-blue-500" />;
      case 'upcoming':
        return <Clock className="h-5 w-5 text-gray-400" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: TimelineItem['status']) => {
    switch (status) {
      case 'completed':
        return 'border-green-500 bg-green-50';
      case 'current':
        return 'border-blue-500 bg-blue-50';
      case 'upcoming':
        return 'border-gray-300 bg-gray-50';
      case 'error':
        return 'border-red-500 bg-red-50';
      case 'warning':
        return 'border-yellow-500 bg-yellow-50';
      default:
        return 'border-gray-300 bg-gray-50';
    }
  };

  const getConnectorColor = (status: TimelineItem['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'current':
        return 'bg-blue-500';
      case 'upcoming':
        return 'bg-gray-300';
      case 'error':
        return 'bg-red-500';
      case 'warning':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-300';
    }
  };

  if (orientation === 'horizontal') {
    return (
      <div className={cn('relative', className)}>
        <div className="flex items-center">
          {items.map((item, index) => (
            <React.Fragment key={item.id}>
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'relative flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all',
                    getStatusColor(item.status),
                    onItemClick && 'cursor-pointer hover:scale-105'
                  )}
                  onClick={() => onItemClick?.(item)}
                >
                  {showIcons && (item.icon || getStatusIcon(item.status))}
                </div>
                
                <div className="mt-2 text-center max-w-32">
                  <h4 className="text-sm font-medium text-gray-900 truncate">
                    {item.title}
                  </h4>
                  {variant === 'detailed' && item.description && (
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                  {showTimestamps && item.timestamp && (
                    <p className="text-xs text-gray-500 mt-1">
                      {item.timestamp}
                    </p>
                  )}
                </div>
              </div>
              
              {showConnectors && index < items.length - 1 && (
                <div className="flex-1 h-0.5 mx-4">
                  <div className={cn('h-full', getConnectorColor(item.status))} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {items.map((item, index) => (
        <div key={item.id} className="relative flex">
          {/* Timeline Line */}
          {showConnectors && index < items.length - 1 && (
            <div className="absolute left-6 top-12 w-0.5 h-full">
              <div className={cn('w-full h-full', getConnectorColor(item.status))} />
            </div>
          )}
          
          {/* Icon/Status Indicator */}
          <div className="flex-shrink-0">
            <div
              className={cn(
                'relative flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all',
                getStatusColor(item.status),
                onItemClick && 'cursor-pointer hover:scale-105'
              )}
              onClick={() => onItemClick?.(item)}
            >
              {showIcons && (item.icon || getStatusIcon(item.status))}
            </div>
          </div>
          
          {/* Content */}
          <div className="ml-4 pb-8 flex-1">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="text-lg font-semibold text-gray-900">
                  {item.title}
                </h4>
                
                {variant === 'detailed' && item.description && (
                  <p className="mt-1 text-gray-600">
                    {item.description}
                  </p>
                )}
                
                {variant === 'compact' && item.description && (
                  <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>
              
              {showTimestamps && item.timestamp && (
                <div className="ml-4 text-sm text-gray-500 whitespace-nowrap">
                  {item.timestamp}
                </div>
              )}
            </div>
            
            {/* Additional Data */}
            {variant === 'detailed' && item.data && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                  {JSON.stringify(item.data, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
