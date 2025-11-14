/**
 * Responsive Preview Component
 * 
 * Device preview modes for responsive testing
 */

'use client';

import React, { useState } from 'react';
import { Smartphone, Tablet, Monitor, Maximize2, Minimize2 } from 'lucide-react';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

type DeviceMode = 'mobile' | 'tablet' | 'desktop' | 'full';

interface DeviceConfig {
  width: string;
  height: string;
  label: string;
  icon: React.ReactNode;
}

const deviceConfigs: Record<DeviceMode, DeviceConfig> = {
  mobile: {
    width: '375px',
    height: '667px',
    label: 'Mobile',
    icon: <Smartphone className="h-4 w-4" />,
  },
  tablet: {
    width: '768px',
    height: '1024px',
    label: 'Tablet',
    icon: <Tablet className="h-4 w-4" />,
  },
  desktop: {
    width: '1280px',
    height: '720px',
    label: 'Desktop',
    icon: <Monitor className="h-4 w-4" />,
  },
  full: {
    width: '100%',
    height: '100%',
    label: 'Full Screen',
    icon: <Maximize2 className="h-4 w-4" />,
  },
};

export const ResponsivePreview: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  const { colors } = useColorScheme();
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('full');
  const [showControls, setShowControls] = useState(true);

  const config = deviceConfigs[deviceMode];

  return (
    <div className={cn('relative', className)}>
      {/* Device Controls */}
      {showControls && (
        <div className="absolute top-4 right-4 z-50 flex items-center gap-2 p-2 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg">
          {(Object.keys(deviceConfigs) as DeviceMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setDeviceMode(mode)}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors',
                deviceMode === mode
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              )}
              title={deviceConfigs[mode].label}
            >
              {deviceConfigs[mode].icon}
              <span className="hidden sm:inline">{deviceConfigs[mode].label}</span>
            </button>
          ))}
          <button
            onClick={() => setShowControls(false)}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded"
          >
            <Minimize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {!showControls && (
        <button
          onClick={() => setShowControls(true)}
          className="absolute top-4 right-4 z-50 p-2 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      )}

      {/* Preview Container */}
      <div
        className={cn(
          'transition-all duration-300 ease-in-out',
          deviceMode === 'full' ? 'w-full h-full' : 'mx-auto',
          deviceMode === 'full' && 'shadow-none'
        )}
        style={
          deviceMode !== 'full'
            ? {
                width: config.width,
                height: config.height,
                maxHeight: '90vh',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                borderRadius: deviceMode === 'mobile' ? '24px' : '8px',
                border: '8px solid #1f2937',
                overflow: 'hidden',
              }
            : {}
        }
      >
        <div
          className={cn(
            'w-full h-full overflow-auto',
            deviceMode !== 'full' && 'bg-white dark:bg-gray-900'
          )}
        >
          {children}
        </div>
      </div>

      {/* Device Info */}
      {deviceMode !== 'full' && (
        <div className="mt-2 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {config.width} × {config.height}
          </p>
        </div>
      )}
    </div>
  );
};

