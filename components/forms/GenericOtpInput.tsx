/**
 * Generic OTP Input Component
 * 
 * A one-time password input component
 */

import React, { useRef, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export interface GenericOtpInputProps {
  length?: number;
  value?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'filled';
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
}

export const GenericOtpInput: React.FC<GenericOtpInputProps> = ({
  length = 6,
  value,
  onChange,
  onComplete,
  size = 'md',
  variant = 'default',
  disabled = false,
  autoFocus = true,
  className,
}) => {
  const [otp, setOtp] = useState<string[]>(Array(length).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const sizeClasses = {
    sm: {
      input: 'w-10 h-10 text-sm',
    },
    md: {
      input: 'w-12 h-12 text-base',
    },
    lg: {
      input: 'w-14 h-14 text-lg',
    },
  };

  const variantClasses = {
    default: 'border border-gray-300 focus:border-blue-500 focus:ring-blue-500',
    outline: 'border-2 border-gray-300 focus:border-blue-500 focus:ring-blue-500',
    filled: 'border-0 bg-gray-100 focus:bg-white focus:ring-2 focus:ring-blue-500',
  };

  useEffect(() => {
    if (value) {
      const valueArray = value.split('').slice(0, length);
      const newOtp = [...otp];
      valueArray.forEach((char, index) => {
        if (index < length) {
          newOtp[index] = char;
        }
      });
      setOtp(newOtp);
    }
  }, [value, length]);

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0]?.focus();
    }
  }, [autoFocus]);

  const handleChange = (index: number, newValue: string) => {
    if (disabled) return;

    const digit = newValue.replace(/[^0-9]/g, '').slice(-1);
    const newOtp = [...otp];
    
    if (digit) {
      newOtp[index] = digit;
      
      if (index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    } else {
      newOtp[index] = '';
    }

    setOtp(newOtp);
    const otpValue = newOtp.join('');
    onChange?.(otpValue);

    if (otpValue.length === length && otpValue.split('').every(d => d !== '')) {
      onComplete?.(otpValue);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    
    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    
    if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, length);
    
    const newOtp = [...otp];
    pastedData.split('').forEach((char, index) => {
      if (index < length) {
        newOtp[index] = char;
      }
    });
    
    setOtp(newOtp);
    const otpValue = newOtp.join('');
    onChange?.(otpValue);

    if (otpValue.length === length) {
      onComplete?.(otpValue);
      inputRefs.current[length - 1]?.focus();
    } else {
      inputRefs.current[pastedData.length]?.focus();
    }
  };

  return (
    <div className={cn('flex items-center space-x-2', className)}>
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={otp[index]}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          disabled={disabled}
          className={cn(
            'text-center font-medium rounded-md transition-colors focus:outline-none focus:ring-2',
            sizeClasses[size].input,
            variantClasses[variant],
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        />
      ))}
    </div>
  );
};

export default GenericOtpInput;
