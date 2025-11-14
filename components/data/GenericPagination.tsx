/**
 * Generic Pagination Component
 * 
 * A flexible pagination component with customizable styling
 */

import React from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showFirstLast?: boolean;
  showPrevNext?: boolean;
  maxVisiblePages?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'bordered';
  disabled?: boolean;
  className?: string;
  showInfo?: boolean;
  showPageSize?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
}

export const GenericPagination: React.FC<GenericPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  showFirstLast = true,
  showPrevNext = true,
  maxVisiblePages = 5,
  size = 'md',
  variant = 'default',
  disabled = false,
  className,
  showInfo = false,
  showPageSize = false,
  pageSize,
  pageSizeOptions = [10, 20, 50, 100],
  onPageSizeChange,
}) => {
  const sizeClasses = {
    sm: {
      button: 'h-8 w-8 text-xs',
      info: 'text-xs',
    },
    md: {
      button: 'h-10 w-10 text-sm',
      info: 'text-sm',
    },
    lg: {
      button: 'h-12 w-12 text-base',
      info: 'text-base',
    },
  };

  const variantClasses = {
    default: 'bg-white border border-gray-300 hover:bg-gray-50',
    minimal: 'bg-transparent border-0 hover:bg-gray-100',
    bordered: 'bg-white border-2 border-gray-300 hover:border-blue-500',
  };

  const getVisiblePages = () => {
    const pages: (number | 'ellipsis')[] = [];
    const halfVisible = Math.floor(maxVisiblePages / 2);
    
    let startPage = Math.max(1, currentPage - halfVisible);
    let endPage = Math.min(totalPages, currentPage + halfVisible);
    
    // Adjust if we're near the beginning or end
    if (currentPage <= halfVisible) {
      endPage = Math.min(totalPages, maxVisiblePages);
    }
    if (currentPage > totalPages - halfVisible) {
      startPage = Math.max(1, totalPages - maxVisiblePages + 1);
    }
    
    // Add first page
    if (startPage > 1) {
      pages.push(1);
      if (startPage > 2) {
        pages.push('ellipsis');
      }
    }
    
    // Add visible pages
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    // Add last page
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push('ellipsis');
      }
      pages.push(totalPages);
    }
    
    return pages;
  };

  const handlePageChange = (page: number) => {
    if (disabled || page < 1 || page > totalPages || page === currentPage) return;
    onPageChange(page);
  };

  const renderPageButton = (page: number | 'ellipsis', index: number) => {
    if (page === 'ellipsis') {
      return (
        <span
          key={`ellipsis-${index}`}
          className={cn(
            'flex items-center justify-center',
            sizeClasses[size].button
          )}
        >
          <MoreHorizontal className="h-4 w-4" />
        </span>
      );
    }

    const isActive = page === currentPage;
    
    return (
      <button
        key={page}
        onClick={() => handlePageChange(page)}
        disabled={disabled}
        className={cn(
          'flex items-center justify-center font-medium transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          sizeClasses[size].button,
          variantClasses[variant],
          isActive && 'bg-blue-600 text-white border-blue-600',
          !isActive && 'text-gray-700'
        )}
      >
        {page}
      </button>
    );
  };

  const renderNavigationButton = (
    onClick: () => void,
    disabled: boolean,
    icon: React.ReactNode,
    label: string
  ) => (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex items-center justify-center font-medium transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        sizeClasses[size].button,
        variantClasses[variant],
        'text-gray-700'
      )}
      aria-label={label}
    >
      {icon}
    </button>
  );

  if (totalPages <= 1) return null;

  return (
    <div className={cn('flex items-center justify-between', className)}>
      <div className="flex items-center space-x-1">
        {showFirstLast && (
          <>
            {renderNavigationButton(
              () => handlePageChange(1),
              disabled || currentPage === 1,
              <ChevronLeft className="h-4 w-4" />,
              'First page'
            )}
          </>
        )}
        
        {showPrevNext && (
          renderNavigationButton(
            () => handlePageChange(currentPage - 1),
            disabled || currentPage === 1,
            <ChevronLeft className="h-4 w-4" />,
            'Previous page'
          )
        )}

        {getVisiblePages().map((page, index) => renderPageButton(page, index))}

        {showPrevNext && (
          renderNavigationButton(
            () => handlePageChange(currentPage + 1),
            disabled || currentPage === totalPages,
            <ChevronRight className="h-4 w-4" />,
            'Next page'
          )
        )}

        {showFirstLast && (
          renderNavigationButton(
            () => handlePageChange(totalPages),
            disabled || currentPage === totalPages,
            <ChevronRight className="h-4 w-4" />,
            'Last page'
          )
        )}
      </div>

      {(showInfo || showPageSize) && (
        <div className="flex items-center space-x-4">
          {showInfo && (
            <div className={cn('text-gray-600', sizeClasses[size].info)}>
              Page {currentPage} of {totalPages}
            </div>
          )}
          
          {showPageSize && pageSize && onPageSizeChange && (
            <div className="flex items-center space-x-2">
              <span className={cn('text-gray-600', sizeClasses[size].info)}>
                Show:
              </span>
              <select
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                disabled={disabled}
                className={cn(
                  'border border-gray-300 rounded px-2 py-1 text-sm',
                  'focus:outline-none focus:ring-2 focus:ring-blue-500',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              >
                {pageSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GenericPagination;