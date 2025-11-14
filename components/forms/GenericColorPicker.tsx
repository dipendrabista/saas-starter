'use client';

import React, { useState } from 'react';
import { Palette, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ColorOption {
  value: string;
  label: string;
  color: string;
}

export interface GenericColorPickerProps {
  value?: string;
  onChange?: (color: string) => void;
  colors?: ColorOption[];
  showCustom?: boolean;
  showPresets?: boolean;
  disabled?: boolean;
  label?: string;
  description?: string;
  error?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const defaultColors: ColorOption[] = [
  { value: '#ef4444', label: 'Red', color: '#ef4444' },
  { value: '#f97316', label: 'Orange', color: '#f97316' },
  { value: '#eab308', label: 'Yellow', color: '#eab308' },
  { value: '#22c55e', label: 'Green', color: '#22c55e' },
  { value: '#06b6d4', label: 'Cyan', color: '#06b6d4' },
  { value: '#3b82f6', label: 'Blue', color: '#3b82f6' },
  { value: '#8b5cf6', label: 'Purple', color: '#8b5cf6' },
  { value: '#ec4899', label: 'Pink', color: '#ec4899' },
  { value: '#6b7280', label: 'Gray', color: '#6b7280' },
  { value: '#000000', label: 'Black', color: '#000000' },
  { value: '#ffffff', label: 'White', color: '#ffffff' },
  { value: '#f59e0b', label: 'Amber', color: '#f59e0b' }
];

export default function GenericColorPicker({
  value = '#3b82f6',
  onChange,
  colors = defaultColors,
  showCustom = true,
  showPresets = true,
  disabled = false,
  label,
  description,
  error,
  className,
  size = 'md'
}: GenericColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customColor, setCustomColor] = useState(value);

  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12'
  };

  const handleColorSelect = (color: string) => {
    onChange?.(color);
    setIsOpen(false);
  };

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    setCustomColor(newColor);
    onChange?.(newColor);
  };

  const selectedColor = colors.find(c => c.value === value) || { value, label: 'Custom', color: value };

  return (
    <div className={cn('relative', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      
      {description && (
        <p className="text-sm text-gray-500 mb-2">{description}</p>
      )}

      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            'relative border rounded-lg transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-primary/20',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error ? 'border-red-500' : 'border-gray-300',
            sizeClasses[size]
          )}
          style={{ backgroundColor: selectedColor.color }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <Palette className={cn(
              'text-white drop-shadow-sm',
              size === 'sm' ? 'h-4 w-4' : size === 'md' ? 'h-5 w-5' : 'h-6 w-6'
            )} />
          </div>
          
          {value && (
            <div className="absolute top-1 right-1">
              <Check className="h-3 w-3 text-white drop-shadow-sm" />
            </div>
          )}
        </button>

        {isOpen && (
          <div className="absolute z-50 mt-2 p-4 bg-white border border-gray-200 rounded-lg shadow-lg min-w-64">
            <div className="space-y-4">
              {/* Preset Colors */}
              {showPresets && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Preset Colors</h4>
                  <div className="grid grid-cols-6 gap-2">
                    {colors.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => handleColorSelect(color.value)}
                        className={cn(
                          'relative h-8 w-8 rounded-md border-2 transition-all hover:scale-110',
                          value === color.value ? 'border-gray-900' : 'border-gray-200'
                        )}
                        style={{ backgroundColor: color.color }}
                        title={color.label}
                      >
                        {value === color.value && (
                          <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow-sm" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Color Input */}
              {showCustom && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Custom Color</h4>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={customColor}
                      onChange={handleCustomColorChange}
                      className="h-8 w-8 border border-gray-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={customColor}
                      onChange={(e) => setCustomColor(e.target.value)}
                      placeholder="#000000"
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              )}

              {/* Selected Color Preview */}
              <div className="pt-2 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <div
                    className="h-6 w-6 rounded border border-gray-300"
                    style={{ backgroundColor: selectedColor.color }}
                  />
                  <div className="text-sm">
                    <div className="font-medium text-gray-900">{selectedColor.label}</div>
                    <div className="text-gray-500 font-mono">{selectedColor.value}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
