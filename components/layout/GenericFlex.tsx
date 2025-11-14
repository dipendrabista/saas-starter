/**
 * Generic Flex Component
 * 
 * Advanced flex layout with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface GenericFlexProps {
  children: React.ReactNode;
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  grow?: boolean;
  shrink?: boolean;
  basis?: 'auto' | 'full' | 'fit' | 'max' | 'min';
  className?: string;
}

export default function GenericFlex({
  children,
  direction = 'row',
  wrap = 'nowrap',
  align = 'start',
  justify = 'start',
  gap = 'md',
  grow = false,
  shrink = true,
  basis = 'auto',
  className
}: GenericFlexProps) {
  const directionClasses = {
    row: 'flex-row',
    column: 'flex-col',
    'row-reverse': 'flex-row-reverse',
    'column-reverse': 'flex-col-reverse'
  };

  const wrapClasses = {
    nowrap: 'flex-nowrap',
    wrap: 'flex-wrap',
    'wrap-reverse': 'flex-wrap-reverse'
  };

  const alignClasses = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
    baseline: 'items-baseline'
  };

  const justifyClasses = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    around: 'justify-around',
    evenly: 'justify-evenly'
  };

  const gapClasses = {
    none: 'gap-0',
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
    xl: 'gap-8'
  };

  const basisClasses = {
    auto: 'basis-auto',
    full: 'basis-full',
    fit: 'basis-fit',
    max: 'basis-max',
    min: 'basis-min'
  };

  return (
    <div
      className={cn(
        'flex',
        directionClasses[direction],
        wrapClasses[wrap],
        alignClasses[align],
        justifyClasses[justify],
        gapClasses[gap],
        grow && 'flex-grow',
        shrink && 'flex-shrink',
        basisClasses[basis],
        className
      )}
    >
      {children}
    </div>
  );
}
