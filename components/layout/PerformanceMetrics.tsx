/**
 * Performance Metrics Component
 * 
 * Display render time, FPS, and performance metrics
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Activity, Clock, Zap, TrendingUp } from 'lucide-react';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

export const PerformanceMetrics: React.FC<{ className?: string }> = ({ className }) => {
  const { colors } = useColorScheme();
  const [renderTime, setRenderTime] = useState<number>(0);
  const [fps, setFps] = useState<number>(60);
  const [isVisible, setIsVisible] = useState(false);
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const fpsInterval = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!isVisible) return;

    const measureFPS = () => {
      frameCount.current++;
      const currentTime = performance.now();
      
      if (currentTime >= lastTime.current + 1000) {
        setFps(frameCount.current);
        frameCount.current = 0;
        lastTime.current = currentTime;
      }
      
      fpsInterval.current = requestAnimationFrame(measureFPS);
    };

    measureFPS();

    return () => {
      if (fpsInterval.current) {
        cancelAnimationFrame(fpsInterval.current);
      }
    };
  }, [isVisible]);

  useEffect(() => {
    const startTime = performance.now();
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const paintEntry = entries.find((entry) => entry.name === 'first-contentful-paint');
      if (paintEntry) {
        setRenderTime(Math.round(paintEntry.startTime));
      }
    });

    observer.observe({ entryTypes: ['paint'] });

    return () => {
      observer.disconnect();
    };
  }, []);

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className={cn(
          'fixed bottom-4 right-4 z-50 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700',
          'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors',
          className
        )}
        title="Performance Metrics"
      >
        <Activity className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className={cn(
      'fixed bottom-4 right-4 z-50 p-4 bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700',
      'min-w-[200px]',
      className
    )}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <Activity className="h-4 w-4" />
          Performance
        </h3>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          ×
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">Render Time</span>
          </div>
          <span className={cn(
            'text-xs font-medium',
            renderTime < 100 ? 'text-green-600 dark:text-green-400' :
            renderTime < 300 ? 'text-yellow-600 dark:text-yellow-400' :
            'text-red-600 dark:text-red-400'
          )}>
            {renderTime}ms
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">FPS</span>
          </div>
          <span className={cn(
            'text-xs font-medium',
            fps >= 55 ? 'text-green-600 dark:text-green-400' :
            fps >= 30 ? 'text-yellow-600 dark:text-yellow-400' :
            'text-red-600 dark:text-red-400'
          )}>
            {fps}
          </span>
        </div>

        <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">Status</span>
          </div>
          <div className={cn(
            'mt-1 text-xs font-medium',
            fps >= 55 && renderTime < 100 ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'
          )}>
            {fps >= 55 && renderTime < 100 ? 'Optimal' : 'Good'}
          </div>
        </div>
      </div>
    </div>
  );
};

