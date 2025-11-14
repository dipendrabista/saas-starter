/**
 * Generic Speedometer/Gauge Component
 * 
 * A speedometer or gauge visualization component
 */

import React from 'react';
import { cn } from '@/lib/utils';

export interface GenericSpeedometerProps {
  value: number;
  min?: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  showMinMax?: boolean;
  label?: string;
  unit?: string;
  segments?: number;
  colors?: string[];
  variant?: 'speedometer' | 'gauge' | 'half-circle';
  className?: string;
}

export const GenericSpeedometer: React.FC<GenericSpeedometerProps> = ({
  value,
  min = 0,
  max = 100,
  size = 'md',
  showValue = true,
  showMinMax = true,
  label,
  unit = '',
  segments = 3,
  colors = ['#10b981', '#f59e0b', '#ef4444'],
  variant = 'speedometer',
  className,
}) => {
  const percentage = Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100);
  const normalizedValue = (value - min) / (max - min);

  const sizeClasses = {
    sm: { width: 150, height: 75, fontSize: 'text-lg', strokeWidth: 8 },
    md: { width: 200, height: 100, fontSize: 'text-xl', strokeWidth: 10 },
    lg: { width: 300, height: 150, fontSize: 'text-2xl', strokeWidth: 12 },
  };

  const sizeConfig = sizeClasses[size];

  const getColor = (percentage: number): string => {
    if (percentage <= 33) return colors[0] || '#10b981';
    if (percentage <= 66) return colors[1] || '#f59e0b';
    return colors[2] || '#ef4444';
  };

  const centerX = sizeConfig.width / 2;
  const centerY = variant === 'half-circle' ? sizeConfig.height : sizeConfig.height;
  const radius = sizeConfig.height * 0.8;
  const startAngle = variant === 'half-circle' ? -Math.PI : -Math.PI * 0.8;
  const endAngle = variant === 'half-circle' ? 0 : Math.PI * 0.8;
  const totalAngle = endAngle - startAngle;

  const angle = startAngle + (normalizedValue * totalAngle);

  const createArc = (start: number, end: number, color: string, radius: number) => {
    const startX = centerX + Math.cos(start) * radius;
    const startY = centerY + Math.sin(start) * radius;
    const endX = centerX + Math.cos(end) * radius;
    const endY = centerY + Math.sin(end) * radius;
    const largeArcFlag = end - start > Math.PI ? 1 : 0;

    return {
      path: `M ${centerX} ${centerY} L ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`,
      color,
    };
  };

  const needleX = centerX + Math.cos(angle) * radius * 0.7;
  const needleY = centerY + Math.sin(angle) * radius * 0.7;

  return (
    <div className={cn('flex flex-col items-center space-y-2', className)}>
      {label && (
        <div className="text-sm font-medium text-gray-700">{label}</div>
      )}

      <svg
        width={sizeConfig.width}
        height={sizeConfig.height + (variant === 'half-circle' ? 0 : 20)}
        className="overflow-visible"
      >
        {/* Background arc */}
        {segments > 0 && (() => {
          const segmentAngle = totalAngle / segments;
          return Array.from({ length: segments }, (_, i) => {
            const segStart = startAngle + i * segmentAngle;
            const segEnd = segStart + segmentAngle;
            const segColor = colors[i % colors.length] || '#gray';
            return createArc(segStart, segEnd, segColor, radius);
          }).map((arc, i) => (
            <path
              key={`segment-${i}`}
              d={arc.path}
              fill={arc.color}
              fillOpacity={0.2}
              stroke={arc.color}
              strokeWidth={sizeConfig.strokeWidth}
            />
          ));
        })()}

        {/* Value arc */}
        <path
          d={createArc(startAngle, angle, getColor(percentage), radius).path}
          fill={getColor(percentage)}
          fillOpacity={0.3}
          stroke={getColor(percentage)}
          strokeWidth={sizeConfig.strokeWidth}
        />

        {/* Needle */}
        <line
          x1={centerX}
          y1={centerY}
          x2={needleX}
          y2={needleY}
          stroke={getColor(percentage)}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <circle
          cx={centerX}
          cy={centerY}
          r={6}
          fill={getColor(percentage)}
        />

        {/* Center value */}
        {showValue && (
          <text
            x={centerX}
            y={centerY + (variant === 'half-circle' ? 30 : 10)}
            textAnchor="middle"
            className={cn('font-bold fill-gray-900', sizeConfig.fontSize)}
          >
            {value.toFixed(0)}
            {unit && <tspan className="text-sm">{unit}</tspan>}
          </text>
        )}
      </svg>

      {showMinMax && (
        <div className="flex items-center justify-between w-full text-xs text-gray-500 px-2">
          <span>{min}{unit}</span>
          <span>{max}{unit}</span>
        </div>
      )}
    </div>
  );
};

export default GenericSpeedometer;
