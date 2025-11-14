/**
 * Generic Sparkline Component
 * 
 * Mini sparkline charts for data trends
 */

import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericSparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  showTrend?: boolean;
  showPoints?: boolean;
  type?: 'line' | 'area' | 'bar';
  strokeWidth?: number;
  className?: string;
}

export const GenericSparkline: React.FC<GenericSparklineProps> = ({
  data = [],
  width = 100,
  height = 30,
  color = '#3b82f6',
  showTrend = true,
  showPoints = false,
  type = 'line',
  strokeWidth = 2,
  className,
}) => {
  if (data.length === 0) {
    return (
      <div
        className={cn('flex items-center justify-center', className)}
        style={{ width, height }}
      >
        <Minus className="h-4 w-4 text-gray-400" />
      </div>
    );
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * height;
    return { x, y, value };
  });

  const pathData = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ');

  const areaPathData = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ') + ` L ${width} ${height} L 0 ${height} Z`;

  const trend = data[data.length - 1] > data[0] ? 'up' : data[data.length - 1] < data[0] ? 'down' : 'flat';
  const trendValue = ((data[data.length - 1] - data[0]) / data[0]) * 100;

  return (
    <div className={cn('inline-flex items-center space-x-2', className)}>
      <svg width={width} height={height} className="overflow-visible">
        {type === 'area' && (
          <path
            d={areaPathData}
            fill={color}
            fillOpacity={0.2}
          />
        )}
        <path
          d={pathData}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {showPoints && points.map((point, index) => (
          <circle
            key={index}
            cx={point.x}
            cy={point.y}
            r={2}
            fill={color}
          />
        ))}
        {type === 'bar' && points.map((point, index) => {
          const barWidth = width / data.length - 1;
          const barHeight = height - point.y;
          return (
            <rect
              key={index}
              x={point.x - barWidth / 2}
              y={point.y}
              width={barWidth}
              height={barHeight}
              fill={color}
              fillOpacity={0.6}
            />
          );
        })}
      </svg>
      {showTrend && (
        <div className="flex items-center space-x-1">
          {trend === 'up' ? (
            <TrendingUp className="h-3 w-3 text-green-500" />
          ) : trend === 'down' ? (
            <TrendingDown className="h-3 w-3 text-red-500" />
          ) : (
            <Minus className="h-3 w-3 text-gray-400" />
          )}
          <span
            className={cn(
              'text-xs font-medium',
              trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-500'
            )}
          >
            {trend !== 'flat' ? `${Math.abs(trendValue).toFixed(1)}%` : '—'}
          </span>
        </div>
      )}
    </div>
  );
};

export default GenericSparkline;
