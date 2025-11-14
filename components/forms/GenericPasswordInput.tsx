'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericPasswordInputProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  label?: string;
  description?: string;
  error?: string;
  showStrength?: boolean;
  minLength?: number;
  maxLength?: number;
  className?: string;
  validation?: {
    isValid: boolean;
    message: string;
  };
}

export default function GenericPasswordInput({
  value = '',
  onChange,
  placeholder = 'Enter password',
  disabled = false,
  required = false,
  label,
  description,
  error,
  showStrength = true,
  minLength = 8,
  maxLength = 128,
  className,
  validation
}: GenericPasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= minLength) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const strength = getPasswordStrength(value);
  const strengthLabels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (newValue.length <= maxLength) {
      onChange?.(newValue);
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
          <Lock className="h-4 w-4" />
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      {description && (
        <p className="text-sm text-gray-500">{description}</p>
      )}

      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={cn(
            'w-full px-3 py-2 pr-20 border rounded-lg transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-primary/20',
            'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed',
            error || (validation && !validation.isValid)
              ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
              : 'border-gray-300 focus:border-primary',
            isFocused && 'ring-2 ring-primary/20'
          )}
        />
        
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          disabled={disabled}
          className={cn(
            'absolute right-3 top-1/2 -translate-y-1/2 p-1',
            'text-gray-400 hover:text-gray-600 transition-colors',
            'disabled:cursor-not-allowed disabled:text-gray-300'
          )}
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>

      {showStrength && value && (
        <div className="space-y-2">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((level) => (
              <div
                key={level}
                className={cn(
                  'h-1 flex-1 rounded-full',
                  level <= strength ? strengthColors[strength - 1] : 'bg-gray-200'
                )}
              />
            ))}
          </div>
          <p className={cn(
            'text-xs font-medium',
            strength <= 2 ? 'text-red-600' : 
            strength <= 3 ? 'text-orange-600' : 
            strength <= 4 ? 'text-blue-600' : 'text-green-600'
          )}>
            {strengthLabels[strength - 1] || 'Very Weak'}
          </p>
        </div>
      )}

      {(error || (validation && !validation.isValid)) && (
        <p className="text-sm text-red-600">
          {error || validation?.message}
        </p>
      )}

      {validation && validation.isValid && (
        <p className="text-sm text-green-600">
          {validation.message}
        </p>
      )}

      <div className="text-xs text-gray-500">
        {value.length}/{maxLength} characters
        {minLength > 0 && ` (minimum ${minLength})`}
      </div>
    </div>
  );
}
