/**
 * Generic Copy to Clipboard Component
 * 
 * A copy-to-clipboard component with feedback
 */

import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericCopyToClipboardProps {
  text: string;
  children?: React.ReactNode;
  showIcon?: boolean;
  showText?: boolean;
  variant?: 'default' | 'button' | 'icon' | 'minimal';
  size?: 'sm' | 'md' | 'lg';
  onCopy?: (text: string) => void;
  className?: string;
}

export const GenericCopyToClipboard: React.FC<GenericCopyToClipboardProps> = ({
  text,
  children,
  showIcon = true,
  showText = true,
  variant = 'default',
  size = 'md',
  onCopy,
  className,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopy?.(text);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  if (variant === 'icon') {
    return (
      <button
        onClick={handleCopy}
        className={cn(
          'p-2 rounded-md hover:bg-gray-100 transition-colors',
          className
        )}
        title={copied ? 'Copied!' : 'Copy to clipboard'}
      >
        {copied ? (
          <Check className="h-4 w-4 text-green-500" />
        ) : (
          <Copy className="h-4 w-4 text-gray-500" />
        )}
      </button>
    );
  }

  if (variant === 'button') {
    return (
      <button
        onClick={handleCopy}
        className={cn(
          'inline-flex items-center space-x-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors',
          sizeClasses[size],
          className
        )}
      >
        {showIcon && (
          copied ? (
            <Check className="h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )
        )}
        {showText && (
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        )}
      </button>
    );
  }

  if (variant === 'minimal') {
    return (
      <button
        onClick={handleCopy}
        className={cn(
          'inline-flex items-center space-x-1 text-blue-600 hover:text-blue-700 transition-colors',
          sizeClasses[size],
          className
        )}
      >
        {showIcon && (
          copied ? (
            <Check className="h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )
        )}
        {showText && (
          <span className="underline">{copied ? 'Copied!' : 'Copy'}</span>
        )}
      </button>
    );
  }

  // Default variant
  return (
    <div className={cn('inline-flex items-center space-x-2', className)}>
      {children && (
        <div className="flex-1">{children}</div>
      )}
      <button
        onClick={handleCopy}
        className={cn(
          'inline-flex items-center space-x-2 px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors',
          sizeClasses[size]
        )}
      >
        {showIcon && (
          copied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4 text-gray-500" />
          )
        )}
        {showText && (
          <span className={cn(
            'font-medium',
            copied ? 'text-green-600' : 'text-gray-700'
          )}>
            {copied ? 'Copied!' : 'Copy'}
          </span>
        )}
      </button>
    </div>
  );
};

export default GenericCopyToClipboard;
