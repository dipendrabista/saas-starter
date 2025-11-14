/**
 * Generic Password Strength Component
 * 
 * Password strength indicator component
 */

import React, { useMemo } from 'react';
import { Check, X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PasswordRequirement {
  label: string;
  test: (password: string) => boolean;
}

export interface GenericPasswordStrengthProps {
  password: string;
  requirements?: PasswordRequirement[];
  showRequirements?: boolean;
  showStrengthBar?: boolean;
  minLength?: number;
  className?: string;
}

export const GenericPasswordStrength: React.FC<GenericPasswordStrengthProps> = ({
  password,
  requirements,
  showRequirements = true,
  showStrengthBar = true,
  minLength = 8,
  className,
}) => {
  const defaultRequirements: PasswordRequirement[] = [
    {
      label: `At least ${minLength} characters`,
      test: (pwd) => pwd.length >= minLength,
    },
    {
      label: 'Contains lowercase letter',
      test: (pwd) => /[a-z]/.test(pwd),
    },
    {
      label: 'Contains uppercase letter',
      test: (pwd) => /[A-Z]/.test(pwd),
    },
    {
      label: 'Contains number',
      test: (pwd) => /[0-9]/.test(pwd),
    },
    {
      label: 'Contains special character',
      test: (pwd) => /[!@#$%^&*(),.?":{}|<>]/.test(pwd),
    },
  ];

  const activeRequirements = requirements || defaultRequirements;

  const strength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: '' };

    const passed = activeRequirements.filter(req => req.test(password)).length;
    const total = activeRequirements.length;
    const percentage = (passed / total) * 100;

    if (percentage < 40) {
      return { score: percentage, label: 'Weak', color: 'bg-red-500' };
    } else if (percentage < 70) {
      return { score: percentage, label: 'Fair', color: 'bg-yellow-500' };
    } else if (percentage < 100) {
      return { score: percentage, label: 'Good', color: 'bg-blue-500' };
    } else {
      return { score: percentage, label: 'Strong', color: 'bg-green-500' };
    }
  }, [password, activeRequirements]);

  return (
    <div className={cn('w-full space-y-3', className)}>
      {showStrengthBar && password && (
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-gray-700">
              Password Strength
            </span>
            <span
              className={cn(
                'text-sm font-medium',
                strength.color === 'bg-red-500' && 'text-red-600',
                strength.color === 'bg-yellow-500' && 'text-yellow-600',
                strength.color === 'bg-blue-500' && 'text-blue-600',
                strength.color === 'bg-green-500' && 'text-green-600'
              )}
            >
              {strength.label}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={cn(
                'h-2 rounded-full transition-all duration-300',
                strength.color
              )}
              style={{ width: `${strength.score}%` }}
            />
          </div>
        </div>
      )}

      {showRequirements && (
        <div className="space-y-2">
          {activeRequirements.map((requirement, index) => {
            const passed = requirement.test(password);
            return (
              <div
                key={index}
                className="flex items-center space-x-2 text-sm"
              >
                {passed ? (
                  <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                ) : (
                  <X className="h-4 w-4 text-gray-400 flex-shrink-0" />
                )}
                <span
                  className={cn(
                    passed ? 'text-green-700' : 'text-gray-500'
                  )}
                >
                  {requirement.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {password && strength.score === 0 && (
        <div className="flex items-start space-x-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
          <AlertCircle className="h-4 w-4 text-yellow-600 flex-shrink-0 mt-0.5" />
          <span className="text-sm text-yellow-800">
            Password must meet all requirements
          </span>
        </div>
      )}
    </div>
  );
};

export default GenericPasswordStrength;
