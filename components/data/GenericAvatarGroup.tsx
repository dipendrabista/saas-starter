/**
 * Generic Avatar Group Component
 * 
 * Display group of avatars with overflow indicator
 */

import React from 'react';
import { Users } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Avatar {
  id: string;
  src?: string;
  alt?: string;
  name?: string;
  color?: string;
}

export interface GenericAvatarGroupProps {
  avatars: Avatar[];
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  spacing?: 'tight' | 'normal' | 'loose';
  showTooltip?: boolean;
  onClick?: (avatar: Avatar) => void;
  className?: string;
}

export const GenericAvatarGroup: React.FC<GenericAvatarGroupProps> = ({
  avatars,
  max = 5,
  size = 'md',
  spacing = 'normal',
  showTooltip = false,
  onClick,
  className,
}) => {
  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
  };

  const spacingClasses = {
    tight: '-ml-2',
    normal: '-ml-3',
    loose: '-ml-4',
  };

  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;

  const getInitials = (name?: string) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarColor = (avatar: Avatar, index: number) => {
    if (avatar.color) return avatar.color;
    
    const colors = [
      'bg-blue-500',
      'bg-green-500',
      'bg-yellow-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-red-500',
      'bg-indigo-500',
      'bg-orange-500',
    ];
    return colors[index % colors.length];
  };

  return (
    <div className={cn('flex items-center', className)}>
      {visibleAvatars.map((avatar, index) => (
        <div
          key={avatar.id}
          className={cn(
            'relative rounded-full border-2 border-white overflow-hidden transition-transform hover:scale-110',
            sizeClasses[size],
            index > 0 && spacingClasses[spacing],
            onClick && 'cursor-pointer'
          )}
          onClick={() => onClick?.(avatar)}
          title={showTooltip ? avatar.name || avatar.alt : undefined}
        >
          {avatar.src ? (
            <img
              src={avatar.src}
              alt={avatar.alt || avatar.name || 'Avatar'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className={cn(
                'w-full h-full flex items-center justify-center text-white font-medium',
                getAvatarColor(avatar, index)
              )}
            >
              {getInitials(avatar.name)}
            </div>
          )}
        </div>
      ))}
      {remainingCount > 0 && (
        <div
          className={cn(
            'relative rounded-full border-2 border-white bg-gray-500 text-white flex items-center justify-center font-medium',
            sizeClasses[size],
            spacingClasses[spacing]
          )}
          title={`+${remainingCount} more`}
        >
          <Users className={cn(
            size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'
          )} />
        </div>
      )}
    </div>
  );
};

export default GenericAvatarGroup;
