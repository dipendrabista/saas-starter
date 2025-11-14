/**
 * Mobile Onboarding Step Component
 * 
 * Mobile-optimized onboarding step with touch gestures and responsive design
 */

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Progress } from '@/components/common/Progress';
import { 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  Smartphone, 
  Tablet, 
  Monitor,
  Touch,
  Swipe,
  Vibrate
} from 'lucide-react';
import { mobileOnboardingService } from '@/lib/onboarding/mobile.service';

interface MobileOnboardingStepProps {
  stepId: string;
  title: string;
  description: string;
  content: React.ReactNode;
  onNext: () => void;
  onPrevious: () => void;
  onComplete: () => void;
  currentStep: number;
  totalSteps: number;
  isCompleted: boolean;
}

export function MobileOnboardingStep({
  stepId,
  title,
  description,
  content,
  onNext,
  onPrevious,
  onComplete,
  currentStep,
  totalSteps,
  isCompleted
}: MobileOnboardingStepProps) {
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [touchEnd, setTouchEnd] = useState<{ x: number; y: number } | null>(null);
  const [deviceInfo, setDeviceInfo] = useState<any>(null);
  const [gestureEnabled, setGestureEnabled] = useState(true);
  const stepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Get device capabilities
    const capabilities = mobileOnboardingService.getCapabilities();
    setDeviceInfo(capabilities);

    // Setup touch gestures
    if (capabilities?.hasTouch) {
      setupTouchGestures();
    }

    // Setup offline support
    mobileOnboardingService.setupOfflineSupport();

    // Setup push notifications
    mobileOnboardingService.setupPushNotifications();

    return () => {
      // Cleanup
    };
  }, []);

  const setupTouchGestures = () => {
    if (!stepRef.current) return;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      setTouchStart({ x: touch.clientX, y: touch.clientY });
      setTouchEnd(null);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      setTouchEnd({ x: touch.clientX, y: touch.clientY });
    };

    const handleTouchEnd = () => {
      if (!touchStart || !touchEnd) return;

      const deltaX = touchEnd.x - touchStart.x;
      const deltaY = touchEnd.y - touchStart.y;
      const minSwipeDistance = 50;

      // Horizontal swipe
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX > 0) {
          // Swipe right - go to previous step
          onPrevious();
          mobileOnboardingService.vibrate(100); // Haptic feedback
        } else {
          // Swipe left - go to next step
          onNext();
          mobileOnboardingService.vibrate(100); // Haptic feedback
        }
      }

      setTouchStart(null);
      setTouchEnd(null);
    };

    stepRef.current.addEventListener('touchstart', handleTouchStart, { passive: true });
    stepRef.current.addEventListener('touchmove', handleTouchMove, { passive: true });
    stepRef.current.addEventListener('touchend', handleTouchEnd, { passive: true });
  };

  const handleNext = () => {
    mobileOnboardingService.vibrate(50); // Haptic feedback
    onNext();
  };

  const handlePrevious = () => {
    mobileOnboardingService.vibrate(50); // Haptic feedback
    onPrevious();
  };

  const handleComplete = () => {
    mobileOnboardingService.vibrate([100, 50, 100]); // Success haptic pattern
    onComplete();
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
    <div 
      ref={stepRef}
      className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800"
      style={{ touchAction: 'pan-y' }}
    >
      {/* Mobile Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getDeviceIcon()}
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {deviceInfo?.deviceType || 'Desktop'}
              </span>
              {deviceInfo?.hasTouch && (
                <Touch className="h-4 w-4 text-blue-500" />
              )}
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {currentStep} of {totalSteps}
              </span>
              <Progress value={(currentStep / totalSteps) * 100} className="w-16" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-6">
        <Card className="w-full max-w-md mx-auto shadow-lg">
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center mb-4">
              {isCompleted ? (
                <CheckCircle className="h-12 w-12 text-green-500" />
              ) : (
                <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                  <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                    {currentStep}
                  </span>
                </div>
              )}
            </div>
            <CardTitle className="text-xl font-bold text-gray-900 dark:text-gray-100">
              {title}
            </CardTitle>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {description}
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Content */}
            <div className="min-h-[200px]">
              {content}
            </div>

            {/* Mobile-specific features */}
            {deviceInfo?.hasTouch && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Swipe className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                    Touch Gestures
                  </span>
                </div>
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  Swipe left to continue, swipe right to go back
                </p>
              </div>
            )}

            {/* Device capabilities */}
            <div className="grid grid-cols-2 gap-2">
              {deviceInfo?.hasVibration && (
                <Badge variant="outline" className="flex items-center space-x-1">
                  <Vibrate className="h-3 w-3" />
                  <span>Haptic</span>
                </Badge>
              )}
              {deviceInfo?.hasGeolocation && (
                <Badge variant="outline" className="flex items-center space-x-1">
                  <span>📍</span>
                  <span>Location</span>
                </Badge>
              )}
              {deviceInfo?.hasCamera && (
                <Badge variant="outline" className="flex items-center space-x-1">
                  <span>📷</span>
                  <span>Camera</span>
                </Badge>
              )}
              {deviceInfo?.hasMicrophone && (
                <Badge variant="outline" className="flex items-center space-x-1">
                  <span>🎤</span>
                  <span>Microphone</span>
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mobile Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-t border-gray-200 dark:border-gray-700">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className="flex items-center space-x-2"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </Button>

            <div className="flex items-center space-x-2">
              {gestureEnabled && (
                <Badge variant="secondary" className="text-xs">
                  Swipe enabled
                </Badge>
              )}
            </div>

            {currentStep === totalSteps ? (
              <Button
                onClick={handleComplete}
                className="flex items-center space-x-2 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4" />
                <span>Complete</span>
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                className="flex items-center space-x-2"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Swipe Indicators */}
      {deviceInfo?.hasTouch && (
        <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 flex space-x-2">
          <div className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
          <div className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
          <div className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
        </div>
      )}
    </div>
  );
}
