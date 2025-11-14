/**
 * Generic Stat Dashboard Component
 * 
 * Statistics dashboard with multiple stat cards
 */

import React from 'react';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StatItem {
  id: string;
  label: string;
  value: string | number;
  change?: number;
  changeType?: 'increase' | 'decrease';
  icon?: React.ReactNode;
  trend?: number[];
  suffix?: string;
  prefix?: string;
}

export interface GenericStatDashboardProps {
  stats: StatItem[];
  columns?: 2 | 3 | 4;
  showTrend?: boolean;
  showIcons?: boolean;
  variant?: 'default' | 'compact' | 'detailed';
  className?: string;
}

export const GenericStatDashboard: React.FC<GenericStatDashboardProps> = ({
  stats,
  columns = 4,
  showTrend = true,
  showIcons = true,
  variant = 'default',
  className,
}) => {
  const gridClasses = {
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  };

  const formatValue = (item: StatItem) => {
    const value = typeof item.value === 'number' 
      ? item.value.toLocaleString() 
      : item.value;
    return `${item.prefix || ''}${value}${item.suffix || ''}`;
  };

  if (variant === 'compact') {
    return (
      <div className={cn('grid gap-4', gridClasses[columns], className)}>
        {stats.map((stat) => (
          <div
            key={stat.id}
            className="p-4 bg-white border border-gray-200 rounded-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">{stat.label}</div>
                <div className="text-2xl font-bold text-gray-900">
                  {formatValue(stat)}
                </div>
              </div>
              {showIcons && stat.icon && (
                <div className="text-gray-400">{stat.icon}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className={cn('grid gap-6', gridClasses[columns], className)}>
        {stats.map((stat) => (
          <div
            key={stat.id}
            className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-medium text-gray-600">
                {stat.label}
              </div>
              {showIcons && stat.icon && (
                <div className="text-gray-400">{stat.icon}</div>
              )}
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">
              {formatValue(stat)}
            </div>
            {showTrend && stat.change !== undefined && (
              <div className="flex items-center space-x-1">
                {stat.changeType === 'increase' ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
                <span
                  className={cn(
                    'text-sm font-medium',
                    stat.changeType === 'increase'
                      ? 'text-green-600'
                      : 'text-red-600'
                  )}
                >
                  {Math.abs(stat.change)}%
                </span>
                <span className="text-sm text-gray-500">vs last period</span>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  // Default variant
  return (
    <div className={cn('grid gap-4', gridClasses[columns], className)}>
      {stats.map((stat) => (
        <div
          key={stat.id}
          className="p-5 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-medium text-gray-600">
              {stat.label}
            </div>
            {showIcons && stat.icon && (
              <div className="text-gray-400">{stat.icon}</div>
            )}
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-2">
            {formatValue(stat)}
          </div>
          {showTrend && stat.change !== undefined && (
            <div className="flex items-center space-x-1 text-sm">
              {stat.changeType === 'increase' ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span
                className={cn(
                  'font-medium',
                  stat.changeType === 'increase'
                    ? 'text-green-600'
                    : 'text-red-600'
                )}
              >
                {Math.abs(stat.change)}%
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default GenericStatDashboard;
