/**
 * Generic Advanced Color Picker Component
 * 
 * An advanced color picker with multiple formats
 */

import React, { useState, useCallback } from 'react';
import { Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'hsv';

export interface GenericColorPickerAdvancedProps {
  value?: string;
  defaultValue?: string;
  format?: ColorFormat;
  showAlpha?: boolean;
  showPreview?: boolean;
  showInput?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onChange?: (color: string) => void;
  onFormatChange?: (format: ColorFormat) => void;
}

export const GenericColorPickerAdvanced: React.FC<GenericColorPickerAdvancedProps> = ({
  value,
  defaultValue = '#000000',
  format = 'hex',
  showAlpha = false,
  showPreview = true,
  showInput = true,
  size = 'md',
  className,
  onChange,
  onFormatChange,
}) => {
  const [color, setColor] = useState(value || defaultValue);
  const [selectedFormat, setSelectedFormat] = useState<ColorFormat>(format);

  const sizeClasses = {
    sm: {
      picker: 'h-32',
      preview: 'h-12 w-12',
      input: 'text-sm px-2 py-1',
    },
    md: {
      picker: 'h-48',
      preview: 'h-16 w-16',
      input: 'text-base px-3 py-2',
    },
    lg: {
      picker: 'h-64',
      preview: 'h-20 w-20',
      input: 'text-lg px-4 py-3',
    },
  };

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  };

  const rgbToHex = (r: number, g: number, b: number) => {
    return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
  };

  const handleColorChange = (newColor: string) => {
    setColor(newColor);
    onChange?.(newColor);
  };

  const handleFormatChange = (newFormat: ColorFormat) => {
    setSelectedFormat(newFormat);
    onFormatChange?.(newFormat);
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
  };

  return (
    <div className={cn('w-full space-y-4', className)}>
      {/* Color Preview */}
      {showPreview && (
        <div className="flex items-center space-x-4">
          <div
            className={cn('rounded-lg border-2 border-gray-300', sizeClasses[size].preview)}
            style={{ backgroundColor: color }}
          />
          {showInput && (
            <div className="flex-1">
              <input
                type="color"
                value={color}
                onChange={(e) => handleColorChange(e.target.value)}
                className={cn('w-full h-full rounded-md cursor-pointer', sizeClasses[size].input)}
              />
            </div>
          )}
        </div>
      )}

      {/* Format Selector */}
      <div className="flex items-center space-x-2">
        {(['hex', 'rgb', 'hsl'] as ColorFormat[]).map((fmt) => (
          <button
            key={fmt}
            onClick={() => handleFormatChange(fmt)}
            className={cn(
              'px-3 py-1 rounded-md text-sm font-medium transition-colors',
              selectedFormat === fmt
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
          >
            {fmt.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Color Input */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={color}
            onChange={(e) => handleColorChange(e.target.value)}
            placeholder="#000000"
            className={cn(
              'flex-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500',
              sizeClasses[size].input
            )}
          />
          <button
            onClick={() => copyToClipboard(color)}
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            <Copy className="h-4 w-4" />
          </button>
        </div>

        {selectedFormat === 'rgb' && hexToRgb(color) && (
          <div className="text-sm text-gray-600">
            RGB: {hexToRgb(color)?.r}, {hexToRgb(color)?.g}, {hexToRgb(color)?.b}
          </div>
        )}
      </div>

      {/* Color Picker Canvas */}
      <div className={cn('relative border border-gray-300 rounded-lg overflow-hidden', sizeClasses[size].picker)}>
        <input
          type="color"
          value={color}
          onChange={(e) => handleColorChange(e.target.value)}
          className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
        />
        <div
          className="absolute inset-0"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
};

export default GenericColorPickerAdvanced;
