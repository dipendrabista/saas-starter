/**
 * Generic Copy Button Component
 * 
 * A button that copies text to clipboard with feedback
 */

import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericCopyButtonProps {
  text: string;
  label?: string;
  successMessage?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'ghost' | 'minimal';
  showIcon?: boolean;
  showText?: boolean;
  className?: string;
  onCopy?: (text: string) => void;
  onError?: (error: Error) => void;
}

export const GenericCopyButton: React.FC<GenericCopyButtonProps> = ({
  text,
  label = 'Copy',
  successMessage = 'Copied!',
  size = 'md',
  variant = 'default',
  showIcon = true,
  showText = true,
  className,
  onCopy,
  onError,
}) => {
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const sizeClasses = {
    sm: {
      button: 'h-8 px-3 text-xs',
      icon: 'h-3 w-3',
    },
    md: {
      button: 'h-10 px-4 text-sm',
      icon: 'h-4 w-4',
    },
    lg: {
      button: 'h-12 px-6 text-base',
      icon: 'h-5 w-5',
    },
  };

  const variantClasses = {
    default: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    outline: 'border border-blue-600 text-blue-600 hover:bg-blue-50 focus:ring-blue-500',
    ghost: 'text-blue-600 hover:bg-blue-50 focus:ring-blue-500',
    minimal: 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:ring-gray-500',
  };

  const handleCopy = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopy?.(text);
      
      // Reset after 2 seconds
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
      onError?.(error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleCopy}
      disabled={isLoading}
      className={cn(
        'inline-flex items-center justify-center font-medium rounded-md transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        sizeClasses[size].button,
        variantClasses[variant],
        className
      )}
    >
      {showIcon && (
        <span className={cn(
          'flex-shrink-0',
          showText && 'mr-2',
          sizeClasses[size].icon
        )}>
          {copied ? (
            <Check className="h-full w-full" />
          ) : (
            <Copy className="h-full w-full" />
          )}
        </span>
      )}
      
      {showText && (
        <span>
          {copied ? successMessage : label}
        </span>
      )}
    </button>
  );
};

export default GenericCopyButton;
