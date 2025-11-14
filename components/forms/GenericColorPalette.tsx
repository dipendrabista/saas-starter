/**
 * Generic Color Palette Component
 * 
 * Color palette picker component
 */

import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ColorOption {
  value: string;
  label?: string;
}

export interface GenericColorPaletteProps {
  colors?: ColorOption[];
  value?: string;
  onChange?: (color: string) => void;
  showLabels?: boolean;
  layout?: 'grid' | 'list';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const GenericColorPalette: React.FC<GenericColorPaletteProps> = ({
  colors,
  value,
  onChange,
  showLabels = false,
  layout = 'grid',
  size = 'md',
  className,
}) => {
  const defaultColors: ColorOption[] = [
    { value: '#000000', label: 'Black' },
    { value: '#FFFFFF', label: 'White' },
    { value: '#FF0000', label: 'Red' },
    { value: '#00FF00', label: 'Green' },
    { value: '#0000FF', label: 'Blue' },
    { value: '#FFFF00', label: 'Yellow' },
    { value: '#FF00FF', label: 'Magenta' },
    { value: '#00FFFF', label: 'Cyan' },
    { value: '#FFA500', label: 'Orange' },
    { value: '#800080', label: 'Purple' },
    { value: '#A52A2A', label: 'Brown' },
    { value: '#808080', label: 'Gray' },
  ];

  const colorOptions = colors || defaultColors;

  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-10 w-10',
  };

  const handleColorClick = (colorValue: string) => {
    onChange?.(colorValue);
  };

  if (layout === 'list') {
    return (
      <div className={cn('space-y-2', className)}>
        {colorOptions.map((color, index) => (
          <button
            key={index}
            onClick={() => handleColorClick(color.value)}
            className={cn(
              'flex items-center space-x-3 w-full p-2 rounded-md hover:bg-gray-100 transition-colors',
              value === color.value && 'bg-blue-50'
            )}
          >
            <div
              className={cn(
                'rounded border-2 transition-all',
                sizeClasses[size],
                value === color.value ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300'
              )}
              style={{ backgroundColor: color.value }}
            >
              {value === color.value && (
                <div className="h-full w-full flex items-center justify-center">
                  <Check className="h-3 w-3 text-white" style={{ filter: 'drop-shadow(0 0 2px rgba(0,0,0,0.8))' }} />
                </div>
              )}
            </div>
            {showLabels && color.label && (
              <span className="text-sm font-medium text-gray-700">
                {color.label}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('grid grid-cols-6 gap-2', className)}>
      {colorOptions.map((color, index) => (
        <button
          key={index}
          onClick={() => handleColorClick(color.value)}
          className="relative"
          title={color.label || color.value}
        >
          <div
            className={cn(
              'rounded border-2 transition-all hover:scale-110',
              sizeClasses[size],
              value === color.value ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300'
            )}
            style={{ backgroundColor: color.value }}
          >
            {value === color.value && (
              <div className="h-full w-full flex items-center justify-center">
                <Check className="h-3 w-3 text-white" style={{ filter: 'drop-shadow(0 0 2px rgba(0,0,0,0.8))' }} />
              </div>
            )}
          </div>
        </button>
      ))}
    </div>
  );
};

export default GenericColorPalette;
