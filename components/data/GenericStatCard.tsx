/**
 * Generic Stat Card Component
 * 
 * A statistics card component for dashboards
 */

import React from 'react';
import { TrendingUp, TrendingDown, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericStatCardProps {
  title: string;
  value: string | number;
  change?: number; // percentage change
  changeLabel?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  variant?: 'default' | 'minimal' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const GenericStatCard: React.FC<GenericStatCardProps> = ({
  title,
  value,
  change,
  changeLabel,
  icon,
  trend,
  variant = 'default',
  size = 'md',
  className,
}) => {
  const sizeClasses = {
    sm: {
      card: 'p-4',
      title: 'text-xs',
      value: 'text-xl',
      change: 'text-xs',
      icon: 'h-4 w-4',
    },
    md: {
      card: 'p-6',
      title: 'text-sm',
      value: 'text-2xl',
      change: 'text-sm',
      icon: 'h-5 w-5',
    },
    lg: {
      card: 'p-8',
      title: 'text-base',
      value: 'text-3xl',
      change: 'text-base',
      icon: 'h-6 w-6',
    },
  };

  const variantClasses = {
    default: 'bg-white border border-gray-200 rounded-lg shadow-sm',
    minimal: 'bg-transparent border-0',
    gradient: 'bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg text-white shadow-lg',
  };

  const getTrendIcon = () => {
    if (change === undefined) return null;
    
    const isPositive = change >= 0;
    const actualTrend = trend || (isPositive ? 'up' : 'down');
    
    if (actualTrend === 'up') {
      return <TrendingUp className={cn(sizeClasses[size].icon, 'text-green-600')} />;
    } else if (actualTrend === 'down') {
      return <TrendingDown className={cn(sizeClasses[size].icon, 'text-red-600')} />;
    }
    return null;
  };

  return (
    <div className={cn(sizeClasses[size].card, variantClasses[variant], className)}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className={cn('text-gray-600 font-medium mb-1', sizeClasses[size].title, variant === 'gradient' && 'text-white/80')}>
            {title}
          </p>
          <p className={cn('font-bold text-gray-900', sizeClasses[size].value, variant === 'gradient' && 'text-white')}>
            {value}
          </p>
        </div>
        {icon && (
          <div className={cn('p-2 bg-blue-100 rounded-lg', variant === 'gradient' && 'bg-white/20')}>
            <div className={sizeClasses[size].icon}>{icon}</div>
          </div>
        )}
      </div>

      {(change !== undefined || changeLabel) && (
        <div className="flex items-center space-x-1">
          {getTrendIcon()}
          {change !== undefined && (
            <span
              className={cn(
                'font-medium',
                sizeClasses[size].change,
                change >= 0 ? 'text-green-600' : 'text-red-600',
                variant === 'gradient' && 'text-white'
              )}
            >
              {change >= 0 ? '+' : ''}
              {change.toFixed(1)}%
            </span>
          )}
          {changeLabel && (
            <span className={cn('text-gray-500', sizeClasses[size].change, variant === 'gradient' && 'text-white/80')}>
              {changeLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default GenericStatCard;
