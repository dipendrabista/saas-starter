/**
 * Google OAuth Utilities
 *
 * Utility functions for Google OAuth integration
 */

import { GoogleOAuthConfig, GoogleOAuthConfigValidation } from './types';
import { logger } from '@/lib/logger';
import React from 'react';

/**
 * Google OAuth Utility Functions
 */
export const GoogleOAuthUtils = {
  /**
   * Check if running in browser environment
   */
  isBrowser: (): boolean => {
    return typeof window !== 'undefined';
  },

  /**
   * Get current origin URL
   */
  getCurrentOrigin: (): string => {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return 'http://localhost:3000';
  },

  /**
   * Generate random state parameter for OAuth
   */
  generateState: (): string => {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  },

  /**
   * Validate email format
   */
  isValidEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Sanitize user data
   */
  sanitizeUserData: (userData: any) => {
    return {
      id: userData.id || '',
      email: userData.email || '',
      name: userData.name || '',
      picture: userData.picture || '',
      verified_email: Boolean(userData.verified_email),
    };
  },

  /**
   * Create error object
   */
  createError: (error: string, description?: string) => ({
    error,
    error_description: description,
    timestamp: new Date().toISOString(),
  }),

  /**
   * Log debug information
   */
  debug: (message: string, data?: unknown, enabled: boolean = false) => {
    if (enabled && typeof console !== 'undefined') {
      logger.info(`[GoogleOAuth] ${message}`, data);
    }
  },

  /**
   * Check if Google API is loaded
   */
  isGoogleAPILoaded: (): boolean => {
    return (
      typeof window !== 'undefined' &&
      typeof window.google !== 'undefined' &&
      typeof window.google.accounts !== 'undefined' &&
      typeof window.google.accounts.oauth2 !== 'undefined'
    );
  },

  /**
   * Wait for Google API to load
   */
  waitForGoogleAPI: (timeout: number = 10000): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (GoogleOAuthUtils.isGoogleAPILoaded()) {
        resolve();
        return;
      }

      const startTime = Date.now();
      const checkInterval = setInterval(() => {
        if (GoogleOAuthUtils.isGoogleAPILoaded()) {
          clearInterval(checkInterval);
          resolve();
        } else if (Date.now() - startTime > timeout) {
          clearInterval(checkInterval);
          reject(new Error('Google API load timeout'));
        }
      }, 100);
    });
  },

  /**
   * Get environment-specific configuration
   */
  getEnvironmentConfig: () => {
    const isDevelopment = process.env.NODE_ENV === 'development';
    const isProduction = process.env.NODE_ENV === 'production';

    return {
      isDevelopment,
      isProduction,
      baseUrl: isDevelopment
        ? 'http://localhost:3000'
        : process.env.NEXT_PUBLIC_APP_URL,
      apiUrl: isDevelopment
        ? 'http://localhost:3000/api'
        : `${process.env.NEXT_PUBLIC_APP_URL}/api`,
    };
  },

  /**
   * Format configuration for display
   */
  formatConfigForDisplay: (
    config: GoogleOAuthConfig
  ): Partial<GoogleOAuthConfig> => {
    return {
      clientId: config.clientId
        ? `${config.clientId.substring(0, 20)}...`
        : 'Not set',
      redirectUri: config.redirectUri || 'Not set',
      scope: config.scope || [],
      uxMode: config.uxMode || 'popup',
    };
  },

  /**
   * Validate and fix configuration
   */
  validateAndFixConfig: (
    config: GoogleOAuthConfig
  ): { config: GoogleOAuthConfig; validation: GoogleOAuthConfigValidation } => {
    const fixedConfig = { ...config };
    const errors: string[] = [];
    const warnings: string[] = [];

    // Fix missing redirect URI
    if (!fixedConfig.redirectUri) {
      fixedConfig.redirectUri = GoogleOAuthUtils.getCurrentOrigin();
      warnings.push('redirectUri was missing, using current origin');
    }

    // Fix missing scope
    if (!fixedConfig.scope || fixedConfig.scope.length === 0) {
      fixedConfig.scope = ['email', 'profile'];
      warnings.push('scope was missing, using default scope');
    }

    // Validate client ID
    if (!fixedConfig.clientId) {
      errors.push('clientId is required');
    } else if (!fixedConfig.clientId.includes('.apps.googleusercontent.com')) {
      warnings.push('clientId should be a valid Google OAuth client ID');
    }

    const validation: GoogleOAuthConfigValidation = {
      isValid: errors.length === 0,
      errors,
      warnings,
    };

    return { config: fixedConfig, validation };
  },

  /**
   * Create configuration from environment variables
   */
  createConfigFromEnv: (): GoogleOAuthConfig => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri =
      process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI ||
      process.env.NEXT_PUBLIC_APP_URL;

    if (!clientId) {
      throw new Error(
        'NEXT_PUBLIC_GOOGLE_CLIENT_ID environment variable is required'
      );
    }

    return {
      clientId,
      clientSecret,
      redirectUri: redirectUri || GoogleOAuthUtils.getCurrentOrigin(),
      scope: ['email', 'profile'],
      uxMode: 'popup',
    };
  },

  /**
   * Storage utilities
   */
  storage: {
    set: (key: string, value: React.FormEvent) => {
      if (GoogleOAuthUtils.isBrowser()) {
        try {
          localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
          logger.warn('Failed to save to localStorage:', error);
        }
      }
    },

    get: (key: string) => {
      if (GoogleOAuthUtils.isBrowser()) {
        try {
          const item = localStorage.getItem(key);
          return item ? JSON.parse(item) : null;
        } catch (error) {
          logger.warn('Failed to read from localStorage:', error);
          return null;
        }
      }
      return null;
    },

    remove: (key: string) => {
      if (GoogleOAuthUtils.isBrowser()) {
        try {
          localStorage.removeItem(key);
        } catch (error) {
          logger.warn('Failed to remove from localStorage:', error);
        }
      }
    },

    clear: () => {
      if (GoogleOAuthUtils.isBrowser()) {
        try {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('google_oauth_token');
          localStorage.removeItem('google_oauth_user');
        } catch (error) {
          logger.warn('Failed to clear localStorage:', error);
        }
      }
    },
  },

  /**
   * URL utilities
   */
  url: {
    addQueryParams: (url: string, params: Record<string, string>) => {
      const urlObj = new URL(url);
      Object.entries(params).forEach(([key, value]) => {
        urlObj.searchParams.set(key, value);
      });
      return urlObj.toString();
    },

    getQueryParam: (url: string, param: string): string | null => {
      const urlObj = new URL(url);
      return urlObj.searchParams.get(param);
    },

    removeQueryParams: (url: string, params: string[]) => {
      const urlObj = new URL(url);
      params.forEach((param) => {
        urlObj.searchParams.delete(param);
      });
      return urlObj.toString();
    },
  },
};

export default GoogleOAuthUtils;
