/**
 * Generic Tag Cloud Component
 * 
 * A tag cloud visualization component
 */

import React, { useState, useMemo } from 'react';
import { Hash, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Tag {
  id: string;
  label: string;
  value?: number;
  color?: string;
  onClick?: () => void;
  onRemove?: () => void;
}

export interface GenericTagCloudProps {
  tags: Tag[];
  minSize?: number;
  maxSize?: number;
  minWeight?: number;
  maxWeight?: number;
  layout?: 'random' | 'grid' | 'flow';
  interactive?: boolean;
  showCount?: boolean;
  onTagClick?: (tag: Tag) => void;
  onTagRemove?: (tag: Tag) => void;
  className?: string;
}

export const GenericTagCloud: React.FC<GenericTagCloudProps> = ({
  tags,
  minSize = 12,
  maxSize = 24,
  minWeight = 1,
  maxWeight = 10,
  layout = 'flow',
  interactive = true,
  showCount = false,
  onTagClick,
  onTagRemove,
  className,
}) => {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const normalizedTags = useMemo(() => {
    if (tags.length === 0) return [];

    const values = tags.map(tag => tag.value || 1);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const range = maxVal - minVal || 1;

    return tags.map(tag => {
      const value = tag.value || 1;
      const normalized = ((value - minVal) / range) * (maxWeight - minWeight) + minWeight;
      const size = ((normalized - minWeight) / (maxWeight - minWeight)) * (maxSize - minSize) + minSize;

      return {
        ...tag,
        normalized,
        size,
      };
    });
  }, [tags, minSize, maxSize, minWeight, maxWeight]);

  const handleTagClick = (tag: Tag) => {
    if (interactive) {
      setSelectedTag(selectedTag === tag.id ? null : tag.id);
      onTagClick?.(tag);
    }
  };

  const handleTagRemove = (e: React.MouseEvent, tag: Tag) => {
    e.stopPropagation();
    onTagRemove?.(tag);
    tag.onRemove?.();
  };

  if (layout === 'grid') {
    return (
      <div className={cn('flex flex-wrap gap-2', className)}>
        {normalizedTags.map((tag) => (
          <button
            key={tag.id}
            onClick={() => handleTagClick(tag)}
            className={cn(
              'inline-flex items-center space-x-1 px-3 py-1 rounded-full transition-all',
              tag.color || 'bg-blue-100 text-blue-800',
              selectedTag === tag.id && 'ring-2 ring-blue-500',
              interactive && 'hover:scale-105 cursor-pointer',
              !interactive && 'cursor-default'
            )}
            style={{
              fontSize: `${tag.size}px`,
              backgroundColor: tag.color || undefined,
            }}
          >
            {showCount && tag.value && (
              <span className="text-xs opacity-75">({tag.value})</span>
            )}
            <span>{tag.label}</span>
            {onTagRemove && (
              <button
                onClick={(e) => handleTagRemove(e, tag)}
                className="ml-1 hover:bg-black/10 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('relative w-full', className)}>
      <div className="flex flex-wrap items-center justify-center gap-2 p-4">
        {normalizedTags.map((tag) => (
          <button
            key={tag.id}
            onClick={() => handleTagClick(tag)}
            className={cn(
              'inline-flex items-center space-x-1 px-2 py-1 rounded-md transition-all',
              tag.color || 'bg-gray-100 text-gray-800',
              selectedTag === tag.id && 'ring-2 ring-blue-500 scale-110',
              interactive && 'hover:scale-105 cursor-pointer',
              !interactive && 'cursor-default'
            )}
            style={{
              fontSize: `${tag.size}px`,
              backgroundColor: tag.color || undefined,
            }}
          >
            <Hash className="h-3 w-3 opacity-75" />
            <span>{tag.label}</span>
            {showCount && tag.value && (
              <span className="text-xs opacity-75 ml-1">({tag.value})</span>
            )}
            {onTagRemove && (
              <button
                onClick={(e) => handleTagRemove(e, tag)}
                className="ml-1 hover:bg-black/10 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default GenericTagCloud;
