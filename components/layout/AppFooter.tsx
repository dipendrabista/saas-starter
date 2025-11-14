/**
 * App Footer Component
 * 
 * Reusable footer component
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export interface AppFooterProps {
  copyright?: string;
  links?: Array<{
    label: string;
    href: string;
  }>;
  className?: string;
}

export const AppFooter: React.FC<AppFooterProps> = ({
  copyright = `© ${new Date().getFullYear()} All rights reserved.`,
  links = [],
  className,
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();

  if (!config.footer.enabled) return null;

  return (
    <footer
      className={cn(
        'px-3 sm:px-4 py-3 sm:py-4 bg-white dark:bg-gray-900',
        `border-t-2 ${colors.border} dark:${colors.borderDark}`,
        config.footer.sticky && 'sticky bottom-0',
        'min-h-[64px]', // Minimum height to align with sidebar bottom
        className
      )}
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-0">
        <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 text-center sm:text-left">
          {copyright}
        </div>
        {links.length > 0 && (
          <div className="flex items-center flex-wrap justify-center gap-2 sm:gap-4">
            {links.map((link, index) => (
              <a
                key={index}
                href={link.href}
                className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </footer>
  );
};

export default AppFooter;

