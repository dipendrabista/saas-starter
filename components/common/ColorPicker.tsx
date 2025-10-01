'use client';

import * as React from 'react';
import { Palette, Check } from 'lucide-react';
import { Button } from '@/components/common/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/common/DropdownMenu';

// Predefined color schemes
export const colorSchemes = {
  blue: {
    name: 'Blue',
    primary: '221.2 83.2% 53.3%',
    primaryForeground: '210 40% 98%',
    accent: '210 40% 96%',
    accentForeground: '222.2 84% 4.9%',
  },
  green: {
    name: 'Green',
    primary: '142.1 76.2% 36.3%',
    primaryForeground: '355.7 100% 97.3%',
    accent: '138.5 76.5% 96.7%',
    accentForeground: '142.1 76.2% 36.3%',
  },
  purple: {
    name: 'Purple',
    primary: '262.1 83.3% 57.8%',
    primaryForeground: '210 40% 98%',
    accent: '263.4 70% 96.1%',
    accentForeground: '262.1 83.3% 57.8%',
  },
  orange: {
    name: 'Orange',
    primary: '24.6 95% 53.1%',
    primaryForeground: '60 9.1% 97.8%',
    accent: '48 96% 89%',
    accentForeground: '24.6 95% 53.1%',
  },
  red: {
    name: 'Red',
    primary: '0 84.2% 60.2%',
    primaryForeground: '210 40% 98%',
    accent: '0 93.3% 94.1%',
    accentForeground: '0 84.2% 60.2%',
  },
  pink: {
    name: 'Pink',
    primary: '330.4 81.2% 60.4%',
    primaryForeground: '210 40% 98%',
    accent: '330.4 81.2% 96.1%',
    accentForeground: '330.4 81.2% 60.4%',
  },
  indigo: {
    name: 'Indigo',
    primary: '238.1 100% 67.1%',
    primaryForeground: '210 40% 98%',
    accent: '238.1 100% 96.1%',
    accentForeground: '238.1 100% 67.1%',
  },
  teal: {
    name: 'Teal',
    primary: '173.4 80.4% 40%',
    primaryForeground: '210 40% 98%',
    accent: '173.4 80.4% 96.1%',
    accentForeground: '173.4 80.4% 40%',
  },
} as const;

export type ColorScheme = keyof typeof colorSchemes;

interface ColorPickerProps {
  currentScheme: ColorScheme;
  onColorChange: (scheme: ColorScheme) => void;
}

export function ColorPicker({ currentScheme, onColorChange }: ColorPickerProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Palette className="h-4 w-4" />
          <span className="sr-only">Change color scheme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Color Scheme</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {Object.entries(colorSchemes).map(([key, scheme]) => (
          <DropdownMenuItem
            key={key}
            onClick={() => onColorChange(key as ColorScheme)}
            className="flex items-center justify-between"
          >
            <div className="flex items-center space-x-2">
              <div
                className="h-4 w-4 rounded-full border"
                style={{
                  backgroundColor: `hsl(${scheme.primary})`,
                }}
              />
              <span>{scheme.name}</span>
            </div>
            {currentScheme === key && (
              <Check className="h-4 w-4" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
