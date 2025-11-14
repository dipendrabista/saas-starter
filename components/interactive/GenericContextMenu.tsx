/**
 * Generic Context Menu Component
 * 
 * A right-click context menu component
 */

import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  separator?: boolean;
  submenu?: ContextMenuItem[];
  action?: () => void;
}

export interface GenericContextMenuProps {
  items: ContextMenuItem[];
  trigger?: React.ReactNode;
  position?: { x: number; y: number };
  onOpen?: () => void;
  onClose?: () => void;
  className?: string;
}

export const GenericContextMenu: React.FC<GenericContextMenuProps> = ({
  items,
  trigger,
  position,
  onOpen,
  onClose,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [hoveredSubmenu, setHoveredSubmenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (position) {
      setMenuPosition(position);
      setIsOpen(true);
      onOpen?.();
    }
  }, [position, onOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        onClose?.();
      }
    };

    const handleContextMenu = (event: MouseEvent) => {
      if (triggerRef.current?.contains(event.target as Node)) {
        event.preventDefault();
        setMenuPosition({ x: event.clientX, y: event.clientY });
        setIsOpen(true);
        onOpen?.();
      }
    };

    if (trigger) {
      const element = triggerRef.current;
      if (element) {
        element.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('mousedown', handleClickOutside);
      }

      return () => {
        if (element) {
          element.removeEventListener('contextmenu', handleContextMenu);
        }
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [trigger, onOpen, onClose]);

  const renderMenuItem = (item: ContextMenuItem, level: number = 0) => {
    if (item.separator) {
      return <hr key={item.id} className="my-1 border-gray-200" />;
    }

    const hasSubmenu = item.submenu && item.submenu.length > 0;
    const isHovered = hoveredSubmenu === item.id;

    return (
      <div
        key={item.id}
        className="relative"
        onMouseEnter={() => hasSubmenu && setHoveredSubmenu(item.id)}
        onMouseLeave={() => hasSubmenu && setHoveredSubmenu(null)}
      >
        <button
          onClick={() => {
            if (!item.disabled && !hasSubmenu) {
              item.action?.();
              setIsOpen(false);
              onClose?.();
            }
          }}
          disabled={item.disabled}
          className={cn(
            'w-full flex items-center justify-between px-4 py-2 text-left text-sm transition-colors',
            'hover:bg-gray-100 focus:outline-none focus:bg-gray-100',
            item.disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          <div className="flex items-center space-x-3">
            {item.icon && <span>{item.icon}</span>}
            <span>{item.label}</span>
          </div>
          {hasSubmenu && (
            <ChevronRight className="h-4 w-4 text-gray-400" />
          )}
        </button>

        {hasSubmenu && isHovered && (
          <div
            className={cn(
              'absolute bg-white border border-gray-200 rounded-md shadow-lg py-1 min-w-[200px] z-50',
              level === 0 ? 'left-full top-0 ml-1' : 'right-full top-0 mr-1'
            )}
          >
            {item.submenu!.map((subItem) => renderMenuItem(subItem, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (!isOpen) {
    return trigger ? <div ref={triggerRef}>{trigger}</div> : null;
  }

  return (
    <>
      {trigger && <div ref={triggerRef}>{trigger}</div>}
      <div
        ref={menuRef}
        className={cn(
          'fixed bg-white border border-gray-200 rounded-md shadow-lg py-1 min-w-[200px] z-50',
          className
        )}
        style={{
          left: `${menuPosition.x}px`,
          top: `${menuPosition.y}px`,
          transform: 'translate(0, 0)',
        }}
      >
        {items.map((item) => renderMenuItem(item))}
      </div>
    </>
  );
};

export default GenericContextMenu;
