/**
 * Maintenance Page
 * 
 * Displays when the system is in maintenance mode
 * Shows maintenance message, countdown timer, and refresh option
 */

'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import { 
  Wrench, 
  Clock, 
  RefreshCw, 
  AlertTriangle,
  CheckCircle,
  Info,
  Calendar
} from 'lucide-react';

interface MaintenanceInfo {
  message: string;
  endTime?: string;
  modeType: string;
  tenantName?: string;
}

export default function MaintenancePage() {
  const searchParams = useSearchParams();
  const [maintenanceInfo, setMaintenanceInfo] = useState<MaintenanceInfo | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date>(new Date());

  useEffect(() => {
    // Get maintenance info from URL params
    const message = searchParams.get('message') || 'System maintenance in progress';
    const endTime = searchParams.get('endTime');
    const modeType = searchParams.get('modeType') || 'full';
    const tenantName = searchParams.get('tenantName');

    setMaintenanceInfo({ message, endTime, modeType, tenantName });

    // Calculate time remaining
    if (endTime) {
      const updateTimeRemaining = () => {
        const now = new Date().getTime();
        const end = new Date(endTime).getTime();
        const difference = end - now;

        if (difference > 0) {
          const days = Math.floor(difference / (1000 * 60 * 60 * 24));
          const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((difference % (1000 * 60)) / 1000);

          if (days > 0) {
            setTimeRemaining(`${days}d ${hours}h ${minutes}m`);
          } else if (hours > 0) {
            setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
          } else if (minutes > 0) {
            setTimeRemaining(`${minutes}m ${seconds}s`);
          } else {
            setTimeRemaining(`${seconds}s`);
          }
        } else {
          setTimeRemaining('Maintenance completed');
          setIsCompleted(true);
        }
      };

      updateTimeRemaining();
      const interval = setInterval(updateTimeRemaining, 1000); // Update every second
      return () => clearInterval(interval);
    }
  }, [searchParams]);

  const handleRefresh = () => {
    setLastChecked(new Date());
    window.location.reload();
  };

  const getModeTypeIcon = (modeType: string) => {
    switch (modeType) {
      case 'full':
        return <AlertTriangle className="w-8 h-8 text-red-600" />;
      case 'partial':
        return <Info className="w-8 h-8 text-yellow-600" />;
      case 'scheduled':
        return <Calendar className="w-8 h-8 text-blue-600" />;
      default:
        return <Wrench className="w-8 h-8 text-orange-600" />;
    }
  };

  const getModeTypeColor = (modeType: string) => {
    switch (modeType) {
      case 'full':
        return 'bg-red-50 border-red-200';
      case 'partial':
        return 'bg-yellow-50 border-yellow-200';
      case 'scheduled':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-orange-50 border-orange-200';
    }
  };

  const getModeTypeBadge = (modeType: string) => {
    switch (modeType) {
      case 'full':
        return <Badge variant="destructive">Full Maintenance</Badge>;
      case 'partial':
        return <Badge variant="secondary">Partial Maintenance</Badge>;
      case 'scheduled':
        return <Badge variant="default">Scheduled Maintenance</Badge>;
      default:
        return <Badge variant="outline">Maintenance</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center mb-4 ${getModeTypeColor(maintenanceInfo?.modeType || 'full')}`}>
            {maintenanceInfo ? getModeTypeIcon(maintenanceInfo.modeType) : <Wrench className="w-8 h-8 text-orange-600" />}
          </div>
          
          <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
            System Maintenance
          </CardTitle>
          
          {maintenanceInfo?.tenantName && (
            <P className="text-sm text-gray-600 mb-2">
              {maintenanceInfo.tenantName}
            </P>
          )}
          
          {maintenanceInfo && getModeTypeBadge(maintenanceInfo.modeType)}
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="text-center">
            <P className="text-gray-600 mb-4">
              {maintenanceInfo?.message || 'We are currently performing scheduled maintenance to improve your experience.'}
            </P>
            
            {maintenanceInfo?.endTime && !isCompleted && (
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-4">
                <Clock className="w-4 h-4" />
                <span>Estimated completion: {timeRemaining}</span>
              </div>
            )}

            {isCompleted && (
              <div className="flex items-center justify-center gap-2 text-sm text-green-600 mb-4">
                <CheckCircle className="w-4 h-4" />
                <span>Maintenance completed! You can now refresh the page.</span>
              </div>
            )}
          </div>

          {/* Maintenance Type Information */}
          {maintenanceInfo?.modeType && (
            <div className={`border rounded-lg p-4 ${getModeTypeColor(maintenanceInfo.modeType)}`}>
              <P className="text-sm">
                <strong>What's happening?</strong><br />
                {maintenanceInfo.modeType === 'full' && 
                  'We\'re performing a complete system update. All services are temporarily unavailable.'
                }
                {maintenanceInfo.modeType === 'partial' && 
                  'We\'re updating specific features. Some functionality may be limited during this time.'
                }
                {maintenanceInfo.modeType === 'scheduled' && 
                  'We\'re performing scheduled maintenance to improve system performance and add new features.'
                }
              </P>
            </div>
          )}

          {/* Progress Indicator */}
          {maintenanceInfo?.endTime && !isCompleted && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Progress</span>
                <span>{timeRemaining}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-1000"
                  style={{
                    width: maintenanceInfo.endTime 
                      ? `${Math.max(0, Math.min(100, 
                          ((new Date().getTime() - new Date(maintenanceInfo.endTime).getTime() + (24 * 60 * 60 * 1000)) / (24 * 60 * 60 * 1000)) * 100
                        ))}%`
                      : '0%'
                  }}
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            <Button 
              onClick={handleRefresh}
              className="w-full"
              variant={isCompleted ? "default" : "outline"}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              {isCompleted ? 'Return to Application' : 'Check Again'}
            </Button>
            
            <P className="text-xs text-center text-gray-500">
              Last checked: {lastChecked.toLocaleTimeString()}
            </P>
          </div>

          {/* Contact Information */}
          <div className="border-t pt-4">
            <P className="text-xs text-center text-gray-500">
              Need immediate assistance? Contact our support team at{' '}
              <a href="mailto:support@yourapp.com" className="text-blue-600 hover:underline">
                support@yourapp.com
              </a>
            </P>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
