/**
 * Generic Sortable List Component
 * 
 * A drag-and-drop sortable list component
 */

import React, { useState } from 'react';
import { GripVertical, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SortableItem {
  id: string;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface GenericSortableListProps {
  items: SortableItem[];
  onReorder?: (items: SortableItem[]) => void;
  variant?: 'default' | 'cards' | 'minimal';
  size?: 'sm' | 'md' | 'lg';
  showDragHandle?: boolean;
  showArrows?: boolean;
  className?: string;
}

export const GenericSortableList: React.FC<GenericSortableListProps> = ({
  items: initialItems,
  onReorder,
  variant = 'default',
  size = 'md',
  showDragHandle = true,
  showArrows = true,
  className,
}) => {
  const [items, setItems] = useState<SortableItem[]>(initialItems);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);

  const sizeClasses = {
    sm: {
      item: 'p-2 text-sm',
      handle: 'h-4 w-4',
    },
    md: {
      item: 'p-3 text-base',
      handle: 'h-5 w-5',
    },
    lg: {
      item: 'p-4 text-lg',
      handle: 'h-6 w-6',
    },
  };

  const variantClasses = {
    default: 'bg-white border border-gray-200 rounded-md',
    cards: 'bg-white border border-gray-200 rounded-lg shadow-sm',
    minimal: 'bg-transparent border-0',
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDraggedOverIndex(index);
  };

  const handleDragEnd = () => {
    if (draggedIndex === null || draggedOverIndex === null) {
      setDraggedIndex(null);
      setDraggedOverIndex(null);
      return;
    }

    const newItems = [...items];
    const draggedItem = newItems[draggedIndex];
    newItems.splice(draggedIndex, 1);
    newItems.splice(draggedOverIndex, 0, draggedItem);

    setItems(newItems);
    onReorder?.(newItems);
    setDraggedIndex(null);
    setDraggedOverIndex(null);
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (newIndex < 0 || newIndex >= items.length) return;

    const newItems = [...items];
    const item = newItems[index];
    newItems.splice(index, 1);
    newItems.splice(newIndex, 0, item);

    setItems(newItems);
    onReorder?.(newItems);
  };

  return (
    <div className={cn('w-full space-y-2', className)}>
      {items.map((item, index) => (
        <div
          key={item.id}
          draggable={!item.disabled}
          onDragStart={() => handleDragStart(index)}
          onDragOver={(e) => handleDragOver(e, index)}
          onDragEnd={handleDragEnd}
          className={cn(
            'flex items-center space-x-3 transition-all duration-200',
            sizeClasses[size].item,
            variantClasses[variant],
            draggedIndex === index && 'opacity-50',
            draggedOverIndex === index && 'border-blue-500 ring-2 ring-blue-300',
            item.disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          {showDragHandle && (
            <div className="cursor-move text-gray-400 hover:text-gray-600">
              <GripVertical className={sizeClasses[size].handle} />
            </div>
          )}

          <div className="flex-1">{item.content}</div>

          {showArrows && (
            <div className="flex flex-col space-y-1">
              <button
                onClick={() => moveItem(index, 'up')}
                disabled={index === 0 || item.disabled}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
 Sindaco              <button
                onClick={() => moveItem(index, 'down')}
                disabled={index === items.length - 1 || item.disabled}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default GenericSortableList;
