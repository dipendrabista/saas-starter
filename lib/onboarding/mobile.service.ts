/**
 * Mobile Onboarding Service
 * 
 * Mobile-first enhancements for onboarding system
 */

import { logger } from '@/lib/logger';

export interface MobileCapabilities {
  hasTouch: boolean;
  hasVibration: boolean;
  hasGeolocation: boolean;
  hasCamera: boolean;
  hasMicrophone: boolean;
  hasAccelerometer: boolean;
  hasGyroscope: boolean;
  screenSize: 'small' | 'medium' | 'large';
  orientation: 'portrait' | 'landscape';
  deviceType: 'mobile' | 'tablet' | 'desktop';
}

export interface TouchGesture {
  type: 'tap' | 'swipe' | 'pinch' | 'longpress' | 'doubletap';
  direction?: 'up' | 'down' | 'left' | 'right';
  threshold: number;
  callback: () => void;
}

export interface MobileOptimization {
  lazyLoading: boolean;
  touchOptimized: boolean;
  gestureSupport: boolean;
  offlineSupport: boolean;
  pushNotifications: boolean;
  adaptiveLayout: boolean;
}

export class MobileOnboardingService {
  private capabilities: MobileCapabilities | null = null;
  private gestures: TouchGesture[] = [];
  private optimization: MobileOptimization = {
    lazyLoading: true,
    touchOptimized: true,
    gestureSupport: true,
    offlineSupport: true,
    pushNotifications: true,
    adaptiveLayout: true
  };

  constructor() {
    this.initializeMobileDetection();
    this.setupTouchGestures();
  }

  /**
   * Initialize mobile device detection
   */
  private initializeMobileDetection(): void {
    if (typeof window === 'undefined') return;

    this.capabilities = {
      hasTouch: 'ontouchstart' in window,
      hasVibration: 'vibrate' in navigator,
      hasGeolocation: 'geolocation' in navigator,
      hasCamera: 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices,
      hasMicrophone: 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices,
      hasAccelerometer: 'DeviceMotionEvent' in window,
      hasGyroscope: 'DeviceOrientationEvent' in window,
      screenSize: this.getScreenSize(),
      orientation: this.getOrientation(),
      deviceType: this.getDeviceType()
    };

    logger.info('Mobile capabilities detected', this.capabilities);
  }

  /**
   * Setup touch gestures
   */
  private setupTouchGestures(): void {
    if (typeof window === 'undefined') return;

    // Swipe gestures
    this.addGesture({
      type: 'swipe',
      direction: 'left',
      threshold: 50,
      callback: () => this.handleSwipeLeft()
    });

    this.addGesture({
      type: 'swipe',
      direction: 'right',
      threshold: 50,
      callback: () => this.handleSwipeRight()
    });

    // Tap gestures
    this.addGesture({
      type: 'tap',
      threshold: 200,
      callback: () => this.handleTap()
    });

    // Long press gestures
    this.addGesture({
      type: 'longpress',
      threshold: 500,
      callback: () => this.handleLongPress()
    });
  }

  /**
   * Get mobile capabilities
   */
  getCapabilities(): MobileCapabilities | null {
    return this.capabilities;
  }

  /**
   * Check if device is mobile
   */
  isMobile(): boolean {
    return this.capabilities?.deviceType === 'mobile' || false;
  }

  /**
   * Check if device is tablet
   */
  isTablet(): boolean {
    return this.capabilities?.deviceType === 'tablet' || false;
  }

  /**
   * Check if device supports touch
   */
  hasTouchSupport(): boolean {
    return this.capabilities?.hasTouch || false;
  }

  /**
   * Get screen size category
   */
  getScreenSize(): 'small' | 'medium' | 'large' {
    if (typeof window === 'undefined') return 'large';

    const width = window.innerWidth;
    
    if (width < 768) return 'small';
    if (width < 1024) return 'medium';
    return 'large';
  }

  /**
   * Get device orientation
   */
  getOrientation(): 'portrait' | 'landscape' {
    if (typeof window === 'undefined') return 'landscape';

    return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
  }

  /**
   * Get device type
   */
  getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
    if (typeof window === 'undefined') return 'desktop';

    const width = window.innerWidth;
    const userAgent = navigator.userAgent.toLowerCase();

    if (width < 768 || /mobile|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(userAgent)) {
      return 'mobile';
    }
    
    if (width < 1024 || /tablet|ipad|playbook|silk/i.test(userAgent)) {
      return 'tablet';
    }
    
    return 'desktop';
  }

  /**
   * Add touch gesture
   */
  addGesture(gesture: TouchGesture): void {
    this.gestures.push(gesture);
    this.setupGestureListener(gesture);
  }

  /**
   * Setup gesture listener
   */
  private setupGestureListener(gesture: TouchGesture): void {
    if (typeof window === 'undefined') return;

    let startX = 0;
    let startY = 0;
    let startTime = 0;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      startTime = Date.now();
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const touch = e.changedTouches[0];
      const endX = touch.clientX;
      const endY = touch.clientY;
      const endTime = Date.now();
      const duration = endTime - startTime;
      const deltaX = endX - startX;
      const deltaY = endY - startY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      // Check gesture type
      if (gesture.type === 'tap' && duration < gesture.threshold && distance < 10) {
        gesture.callback();
      } else if (gesture.type === 'longpress' && duration > gesture.threshold && distance < 10) {
        gesture.callback();
      } else if (gesture.type === 'swipe') {
        if (gesture.direction === 'left' && deltaX < -gesture.threshold && Math.abs(deltaY) < Math.abs(deltaX)) {
          gesture.callback();
        } else if (gesture.direction === 'right' && deltaX > gesture.threshold && Math.abs(deltaY) < Math.abs(deltaX)) {
          gesture.callback();
        }
      }
    };

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
  }

  /**
   * Handle swipe left
   */
  private handleSwipeLeft(): void {
    logger.info('Swipe left gesture detected');
    // Implement swipe left logic
  }

  /**
   * Handle swipe right
   */
  private handleSwipeRight(): void {
    logger.info('Swipe right gesture detected');
    // Implement swipe right logic
  }

  /**
   * Handle tap
   */
  private handleTap(): void {
    logger.info('Tap gesture detected');
    // Implement tap logic
  }

  /**
   * Handle long press
   */
  private handleLongPress(): void {
    logger.info('Long press gesture detected');
    // Implement long press logic
  }

  /**
   * Vibrate device
   */
  vibrate(pattern: number | number[]): void {
    if (this.capabilities?.hasVibration && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }

  /**
   * Get geolocation
   */
  async getGeolocation(): Promise<GeolocationPosition | null> {
    if (!this.capabilities?.hasGeolocation) {
      return null;
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => resolve(position),
        (error) => reject(error),
        { timeout: 10000, enableHighAccuracy: true }
      );
    });
  }

  /**
   * Get camera access
   */
  async getCameraAccess(): Promise<MediaStream | null> {
    if (!this.capabilities?.hasCamera) {
      return null;
    }

    try {
      return await navigator.mediaDevices.getUserMedia({ video: true });
    } catch (error) {
      logger.error('Failed to access camera', error);
      return null;
    }
  }

  /**
   * Get microphone access
   */
  async getMicrophoneAccess(): Promise<MediaStream | null> {
    if (!this.capabilities?.hasMicrophone) {
      return null;
    }

    try {
      return await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      logger.error('Failed to access microphone', error);
      return null;
    }
  }

  /**
   * Setup push notifications
   */
  async setupPushNotifications(): Promise<boolean> {
    if (!('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  /**
   * Send push notification
   */
  sendPushNotification(title: string, body: string, icon?: string): void {
    if (Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: icon || '/favicon.ico'
      });
    }
  }

  /**
   * Setup offline support
   */
  setupOfflineSupport(): void {
    if (typeof window === 'undefined') return;

    // Service worker registration
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          logger.info('Service worker registered', registration);
        })
        .catch((error) => {
          logger.error('Service worker registration failed', error);
        });
    }

    // Offline event listeners
    window.addEventListener('online', () => {
      logger.info('Device is online');
      this.handleOnline();
    });

    window.addEventListener('offline', () => {
      logger.info('Device is offline');
      this.handleOffline();
    });
  }

  /**
   * Handle online event
   */
  private handleOnline(): void {
    // Sync offline data
    this.syncOfflineData();
  }

  /**
   * Handle offline event
   */
  private handleOffline(): void {
    // Show offline message
    this.showOfflineMessage();
  }

  /**
   * Sync offline data
   */
  private async syncOfflineData(): Promise<void> {
    // Implement offline data sync
    logger.info('Syncing offline data');
  }

  /**
   * Show offline message
   */
  private showOfflineMessage(): void {
    // Show offline notification
    this.sendPushNotification(
      'Offline Mode',
      'You are currently offline. Some features may be limited.',
      '/offline-icon.png'
    );
  }

  /**
   * Get adaptive layout configuration
   */
  getAdaptiveLayout(): {
    columns: number;
    spacing: number;
    fontSize: number;
    buttonSize: 'small' | 'medium' | 'large';
  } {
    const screenSize = this.getScreenSize();
    const deviceType = this.getDeviceType();

    if (deviceType === 'mobile' || screenSize === 'small') {
      return {
        columns: 1,
        spacing: 16,
        fontSize: 14,
        buttonSize: 'large'
      };
    }

    if (deviceType === 'tablet' || screenSize === 'medium') {
      return {
        columns: 2,
        spacing: 24,
        fontSize: 16,
        buttonSize: 'medium'
      };
    }

    return {
      columns: 3,
      spacing: 32,
      fontSize: 18,
      buttonSize: 'medium'
    };
  }

  /**
   * Get mobile optimization status
   */
  getOptimizationStatus(): MobileOptimization {
    return this.optimization;
  }

  /**
   * Update optimization settings
   */
  updateOptimization(optimization: Partial<MobileOptimization>): void {
    this.optimization = { ...this.optimization, ...optimization };
    logger.info('Mobile optimization updated', this.optimization);
  }
}

// Export singleton instance
export const mobileOnboardingService = new MobileOnboardingService();
