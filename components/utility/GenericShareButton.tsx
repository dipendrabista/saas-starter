/**
 * Generic Share Button Component
 * 
 * A share button component for social media and native sharing
 */

import React, { useState } from 'react';
import { Share2, Facebook, Twitter, Linkedin, Mail, Link2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ShareOption {
  platform: string;
  label: string;
  icon: React.ReactNode;
  action: () => void;
}

export interface GenericShareButtonProps {
  url?: string;
  title?: string;
  description?: string;
  shareOptions?: ShareOption[];
  showNative?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'minimal';
  className?: string;
}

export const GenericShareButton: React.FC<GenericShareButtonProps> = ({
  url = typeof window !== 'undefined' ? window.location.href : '',
  title = document.title,
  description = '',
  shareOptions,
  showNative = true,
  size = 'md',
  variant = 'default',
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const sizeClasses = {
    sm: {
      button: 'h-8 px-3 text-xs',
      icon: 'h-3 w-3',
      dropdown: 'p-2',
      item: 'px-2 py-1 text-xs',
    },
    md: {
      button: 'h-10 px-4 text-sm',
      icon: 'h-4 w-4',
      dropdown: 'p-3',
      item: 'px-3 py-2 text-sm',
    },
    lg: {
      button: 'h-12 px-6 text-base',
      icon: 'h-5 w-5',
      dropdown: 'p-4',
      item: 'px-4 py-3 text-base',
    },
  };

  const variantClasses = {
    default: 'bg-blue-600 text-white hover:bg-blue-700',
    outline: 'border border-blue-600 text-blue-600 hover:bg-blue-50',
    minimal: 'text-blue-600 hover:bg-blue-50',
  };

  const defaultShareOptions: ShareOption[] = [
    {
      platform: 'facebook',
      label: 'Facebook',
      icon: <Facebook className={sizeClasses[size].icon} />,
      action: () => {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
      },
    },
    {
      platform: 'twitter',
      label: 'Twitter',
      icon: <Twitter className={sizeClasses[size].icon} />,
      action: () => {
        window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank');
      },
    },
    {
      platform: 'linkedin',
      label: 'LinkedIn',
      icon: <Linkedin className={sizeClasses[size].icon} />,
      action: () => {
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
      },
    },
    {
      platform: 'email',
      label: 'Email',
      icon: <Mail className={sizeClasses[size].icon} />,
      action: () => {
        window.location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(description + '\n\n' + url)}`;
      },
    },
    {
      platform: 'copy',
      label: 'Copy Link',
      icon: <Link2 className={sizeClasses[size].icon} />,
      action: async () => {
        await navigator.clipboard.writeText(url);
        setIsOpen(false);
      },
    },
  ];

  const options = shareOptions || defaultShareOptions;

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: description,
          url,
        });
        setIsOpen(false);
      } catch (error) {
        console.log('Error sharing', error);
      }
    }
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'inline-flex items-center space-x-2 font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
          sizeClasses[size].button,
          variantClasses[variant],
          className
        )}
      >
        <Share2 className={sizeClasses[size].icon} />
        <span>Share</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className={cn(
            'absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[200px]',
            sizeClasses[size].dropdown
          )}>
            {showNative && navigator.share && (
              <>
                <button
                  onClick={handleNativeShare}
                  className={cn(
                    'w-full flex items-center space-x-3 text-left hover:bg-gray-100 rounded-md transition-colors',
                    sizeClasses[size].item
                  )}
                >
                  <Share2 className={sizeClasses[size].icon} />
                  <span>Native Share</span>
                </button>
                <hr className="my-2 border-gray-200" />
              </>
            )}
            {options.map((option) => (
              <button
                key={option.platform}
                onClick={() => {
                  option.action();
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full flex items-center space-x-3 text-left hover:bg-gray-100 rounded-md transition-colors',
                  sizeClasses[size].item
                )}
              >
                {option.icon}
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default GenericShareButton;
