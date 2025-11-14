/**
 * Generic Tag Input Component
 * 
 * An input component for entering tags/labels
 */

import React, { useState, KeyboardEvent } from 'react';
import { X, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericTagInputProps {
  tags?: string[];
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  allowDuplicates?: boolean;
  separator?: string;
  variant?: 'default' | 'pills' | 'minimal';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
}

export const GenericTagInput: React.FC<GenericTagInputProps> = ({
  tags: initialTags = [],
  onChange,
  placeholder = 'Add tags...',
  maxTags,
  allowDuplicates = false,
  separator = ',',
  variant = 'default',
  size = 'md',
  disabled = false,
  className,
}) => {
  const [tags, setTags] = useState<string[]>(initialTags);
  const [inputValue, setInputValue] = useState('');

  const sizeClasses = {
    sm: {
      container: 'px-2 py-1 text-sm',
      tag: 'text-xs px-2 py-0.5',
      input: 'text-sm',
    },
    md: {
      container: 'px-3 py-2 text-base',
      tag: 'text-sm px-3 py-1',
      input: 'text-base',
    },
    lg: {
      container: 'px-4 py-3 text-lg',
      tag: 'text-base px-4 py-1.5',
      input: 'text-lg',
    },
  };

  const variantClasses = {
    default: 'border border-gray-300 bg-white',
    pills: 'border-2 border-gray-300 bg-gray-50',
    minimal: 'border-0 bg-transparent border-b-2 border-gray-300',
  };

  const addTag = (tag: string) => {
    const trimmedTag = tag.trim();
    
    if (!trimmedTag) return;
    if (maxTags && tags.length >= maxTags) return;
    if (!allowDuplicates && tags.includes(trimmedTag)) return;

    const newTags = [...tags, trimmedTag];
    setTags(newTags);
    onChange?.(newTags);
    setInputValue('');
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = tags.filter(tag => tag !== tagToRemove);
    setTags(newTags);
    onChange?.(newTags);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === separator) {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === 'Backspace' && inputValue === '' && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  const handleBlur = () => {
    if (inputValue.trim()) {
      addTag(inputValue);
    }
  };

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2 rounded-md transition-colors',
        sizeClasses[size].container,
        variantClasses[variant],
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {tags.map((tag, index) => (
        <span
          key={index}
          className={cn(
            'inline-flex items-center space-x-1 bg-blue-100 text-blue-800 rounded-full font-medium',
            sizeClasses[size].tag
          )}
        >
          <span>{tag}</span>
          {!disabled && (
            <button
              onClick={() => removeTag(tag)}
              className="hover:bg-blue-200 rounded-full p-0.5 transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </span>
      ))}
      
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        placeholder={tags.length === 0 ? placeholder : ''}
        disabled={disabled || (maxTags !== undefined && tags.length >= maxTags)}
        className={cn(
          'flex-1 min-w-[120px] outline-none bg-transparent',
          sizeClasses[size].input,
          disabled && 'cursor-not-allowed'
        )}
      />
      
      {maxTags && (
        <span className="text-xs text-gray-500">
          {tags.length}/{maxTags}
        </span>
      )}
    </div>
  );
};

export default GenericTagInput;
