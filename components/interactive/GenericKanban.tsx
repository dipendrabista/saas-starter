'use client';

import React, { useState } from 'react';
import { Plus, MoreHorizontal, Edit, Trash2, Archive } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  assignee?: {
    id: string;
    name: string;
    avatar?: string;
  };
  tags?: string[];
  dueDate?: string;
  data?: any;
}

export interface KanbanColumn {
  id: string;
  title: string;
  status: string;
  color?: string;
  cards: KanbanCard[];
  maxCards?: number;
}

export interface GenericKanbanProps {
  columns: KanbanColumn[];
  onCardMove?: (cardId: string, fromStatus: string, toStatus: string) => void;
  onCardAdd?: (columnId: string, card: Omit<KanbanCard, 'id'>) => void;
  onCardEdit?: (cardId: string, card: KanbanCard) => void;
  onCardDelete?: (cardId: string) => void;
  onColumnAdd?: (column: Omit<KanbanColumn, 'id' | 'cards'>) => void;
  onColumnEdit?: (columnId: string, column: Omit<KanbanColumn, 'id' | 'cards'>) => void;
  onColumnDelete?: (columnId: string) => void;
  showAddCard?: boolean;
  showAddColumn?: boolean;
  showCardActions?: boolean;
  showColumnActions?: boolean;
  className?: string;
  cardClassName?: string;
  columnClassName?: string;
}

export default function GenericKanban({
  columns,
  onCardMove,
  onCardAdd,
  onCardEdit,
  onCardDelete,
  onColumnAdd,
  onColumnEdit,
  onColumnDelete,
  showAddCard = true,
  showAddColumn = true,
  showCardActions = true,
  showColumnActions = true,
  className,
  cardClassName,
  columnClassName
}: GenericKanbanProps) {
  const [draggedCard, setDraggedCard] = useState<KanbanCard | null>(null);
  const [draggedOverColumn, setDraggedOverColumn] = useState<string | null>(null);

  const getPriorityColor = (priority: KanbanCard['priority']) => {
    switch (priority) {
      case 'urgent':
        return 'border-l-red-500 bg-red-50';
      case 'high':
        return 'border-l-orange-500 bg-orange-50';
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'low':
        return 'border-l-green-500 bg-green-50';
      default:
        return 'border-l-gray-300 bg-gray-50';
    }
  };

  const handleDragStart = (e: React.DragEvent, card: KanbanCard) => {
    setDraggedCard(card);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDraggedOverColumn(columnId);
  };

  const handleDragLeave = () => {
    setDraggedOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    
    if (draggedCard && draggedCard.status !== columnId) {
      onCardMove?.(draggedCard.id, draggedCard.status, columnId);
    }
    
    setDraggedCard(null);
    setDraggedOverColumn(null);
  };

  const handleCardAdd = (columnId: string) => {
    const newCard: Omit<KanbanCard, 'id'> = {
      title: 'New Card',
      description: 'Click to edit',
      status: columnId,
      priority: 'medium'
    };
    onCardAdd?.(columnId, newCard);
  };

  const handleColumnAdd = () => {
    const newColumn: Omit<KanbanColumn, 'id' | 'cards'> = {
      title: 'New Column',
      status: `column-${Date.now()}`,
      color: '#3b82f6'
    };
    onColumnAdd?.(newColumn);
  };

  return (
    <div className={cn('flex gap-6 overflow-x-auto pb-4', className)}>
      {columns.map((column) => (
        <div
          key={column.id}
          className={cn(
            'flex-shrink-0 w-80 bg-gray-50 rounded-lg p-4 transition-all',
            draggedOverColumn === column.id && 'ring-2 ring-primary ring-opacity-50',
            columnClassName
          )}
          onDragOver={(e) => handleDragOver(e, column.id)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, column.id)}
        >
          {/* Column Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: column.color || '#3b82f6' }}
              />
              <h3 className="font-semibold text-gray-900">{column.title}</h3>
              <span className="text-sm text-gray-500">({column.cards.length})</span>
            </div>
            
            {showColumnActions && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onColumnEdit?.(column.id, column)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onColumnDelete?.(column.id)}
                  className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Cards */}
          <div className="space-y-3 min-h-32">
            {column.cards.map((card) => (
              <div
                key={card.id}
                draggable
                onDragStart={(e) => handleDragStart(e, card)}
                className={cn(
                  'p-4 bg-white rounded-lg shadow-sm border-l-4 cursor-move transition-all hover:shadow-md',
                  getPriorityColor(card.priority),
                  cardClassName
                )}
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-gray-900 text-sm">{card.title}</h4>
                  
                  {showCardActions && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onCardEdit?.(card.id, card)}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <Edit className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => onCardDelete?.(card.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
                
                {card.description && (
                  <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                    {card.description}
                  </p>
                )}
                
                {/* Tags */}
                {card.tags && card.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {card.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                
                {/* Footer */}
                <div className="flex items-center justify-between text-xs text-gray-500">
                  {card.assignee && (
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-4 bg-gray-300 rounded-full flex items-center justify-center">
                        {card.assignee.avatar ? (
                          <img
                            src={card.assignee.avatar}
                            alt={card.assignee.name}
                            className="w-4 h-4 rounded-full"
                          />
                        ) : (
                          <span className="text-xs">
                            {card.assignee.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <span>{card.assignee.name}</span>
                    </div>
                  )}
                  
                  {card.dueDate && (
                    <span className="text-red-500">
                      Due: {new Date(card.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
            
            {/* Add Card Button */}
            {showAddCard && (
              <button
                onClick={() => handleCardAdd(column.id)}
                className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Card
              </button>
            )}
          </div>
        </div>
      ))}
      
      {/* Add Column Button */}
      {showAddColumn && (
        <div className="flex-shrink-0 w-80">
          <button
            onClick={handleColumnAdd}
            className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="h-6 w-6" />
            Add Column
          </button>
        </div>
      )}
    </div>
  );
}
