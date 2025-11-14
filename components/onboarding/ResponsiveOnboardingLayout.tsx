/**
 * Responsive Onboarding Layout
 * 
 * Adaptive layout for different screen sizes and devices
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { 
  Smartphone, 
  Tablet, 
  Monitor, 
  Wifi, 
  WifiOff,
  Battery,
  Signal
} from 'lucide-react';
import { mobileOnboardingService } from '@/lib/onboarding/mobile.service';

interface ResponsiveOnboardingLayoutProps {
  children: React.ReactNode;
  title: string;
  description?: string;
  showDeviceInfo?: boolean;
  showNetworkStatus?: boolean;
}

export function ResponsiveOnboardingLayout({
  children,
  title,
  description,
  showDeviceInfo = true,
  showNetworkStatus = true
}: ResponsiveOnboardingLayoutProps) {
  const [deviceInfo, setDeviceInfo] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [networkStatus, setNetworkStatus] = useState<any>(null);

  useEffect(() => {
    // Get device capabilities
    const capabilities = mobileOnboardingService.getCapabilities();
    setDeviceInfo(capabilities);

    // Setup network monitoring
    if (showNetworkStatus) {
      setupNetworkMonitoring();
    }

    // Setup battery monitoring
    if ('getBattery' in navigator) {
      setupBatteryMonitoring();
    }

    // Setup online/offline detection
    setIsOnline(navigator.onLine);
    window.addEventListener('online', () => setIsOnline(true));
    window.addEventListener('offline', () => setIsOnline(false));

    return () => {
      window.removeEventListener('online', () => setIsOnline(true));
      window.removeEventListener('offline', () => setIsOnline(false));
    };
  }, []);

  const setupNetworkMonitoring = async () => {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      setNetworkStatus({
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
        saveData: connection.saveData
      });
    }
  };

  const setupBatteryMonitoring = async () => {
    try {
      const battery = await (navigator as any).getBattery();
      setBatteryLevel(Math.round(battery.level * 100));
      
      battery.addEventListener('levelchange', () => {
        setBatteryLevel(Math.round(battery.level * 100));
      });
    } catch (error) {
      console.log('Battery API not supported');
    }
  };

  const getDeviceIcon = () => {
    if (!deviceInfo) return <Monitor className="h-5 w-5" />;
    
    switch (deviceInfo.deviceType) {
      case 'mobile': return <Smartphone className="h-5 w-5" />;
      case 'tablet': return <Tablet className="h-5 w-5" />;
      default: return <Monitor className="h-5 w-5" />;
    }
  };

  const getAdaptiveLayout = () => {
    const layout = mobileOnboardingService.getAdaptiveLayout();
    return layout;
  };

  const layout = getAdaptiveLayout();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {getDeviceIcon()}
              <div>
                <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {title}
                </h1>
                {description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {description}
                  </p>
                )}
              </div>
            </div>

            {/* Device Status */}
            <div className="flex items-center space-x-2">
              {showNetworkStatus && (
                <div className="flex items-center space-x-1">
                  {isOnline ? (
                    <Wifi className="h-4 w-4 text-green-500" />
                  ) : (
                    <WifiOff className="h-4 w-4 text-red-500" />
                  )}
                  {networkStatus && (
                    <Badge variant="outline" className="text-xs">
                      {networkStatus.effectiveType}
                    </Badge>
                  )}
                </div>
              )}

              {batteryLevel !== null && (
                <div className="flex items-center space-x-1">
                  <Battery className="h-4 w-4 text-gray-500" />
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    {batteryLevel}%
                  </span>
                </div>
              )}

              {showDeviceInfo && deviceInfo && (
                <Badge variant="outline" className="text-xs">
                  {deviceInfo.screenSize}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-6">
        <div 
          className="w-full max-w-4xl mx-auto"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${layout.columns}, 1fr)`,
            gap: `${layout.spacing}px`
          }}
        >
          {children}
        </div>
      </div>

      {/* Offline Banner */}
      {!isOnline && (
        <div className="fixed bottom-0 left-0 right-0 bg-red-500 text-white p-3 text-center">
          <div className="flex items-center justify-center space-x-2">
            <WifiOff className="h-4 w-4" />
            <span className="text-sm font-medium">
              You are offline. Some features may be limited.
            </span>
          </div>
        </div>
      )}

      {/* Low Battery Warning */}
      {batteryLevel !== null && batteryLevel < 20 && (
        <div className="fixed top-16 left-4 right-4 bg-yellow-500 text-white p-3 rounded-lg shadow-lg">
          <div className="flex items-center justify-center space-x-2">
            <Battery className="h-4 w-4" />
            <span className="text-sm font-medium">
              Low battery: {batteryLevel}%. Consider charging your device.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
