import { logger } from '@/lib/logger';
import { User } from '@prisma/client';

/**
 * Subdomain Authentication Helper
 *
 * Handles authentication across subdomains since localStorage is domain-specific.
 * Uses URL parameters and postMessage for cross-domain authentication.
 */

// Simple cache to prevent excessive localStorage reads
let authCache: { data: AuthData | null; timestamp: number } | null = null;
const CACHE_DURATION = 1000; // 1 second cache

export interface AuthData {
  accessToken: string;
  refreshToken: string;
  user: User;
  timestamp: number;
}

/**
 * Set authentication data for subdomain sharing
 */
export function setSubdomainAuth(authData: AuthData): void {
  if (typeof window === 'undefined') return;

  // Store in localStorage for main domain
  localStorage.setItem('access_token', authData.accessToken);
  localStorage.setItem('refresh_token', authData.refreshToken);
  localStorage.setItem('user_data', JSON.stringify(authData.user));
  localStorage.setItem('auth_timestamp', authData.timestamp.toString());
  localStorage.setItem('auth_method', 'subdomain');

  // Also store in sessionStorage for cross-domain access
  sessionStorage.setItem('subdomain_auth', JSON.stringify(authData));
  
  // Update cache
  authCache = { data: authData, timestamp: Date.now() };
}

/**
 * Get authentication data from subdomain
 */
export function getSubdomainAuth(): AuthData | null {
  if (typeof window === 'undefined') return null;

  // Check cache first
  if (authCache && Date.now() - authCache.timestamp < CACHE_DURATION) {
    return authCache.data;
  }

  try {
    // First try localStorage (for main domain)
    const userData = localStorage.getItem('user_data');
    const accessToken = localStorage.getItem('access_token');
    const authTimestamp = localStorage.getItem('auth_timestamp');

    // Only log in debug mode to reduce noise
    if (process.env.NODE_ENV === 'development' && Math.random() < 0.01) {
      logger.debug('getSubdomainAuth - Checking localStorage:', {
        hasUserData: !!userData,
        hasAccessToken: !!accessToken,
        hasAuthTimestamp: !!authTimestamp,
      });
    }

    if (userData && accessToken && authTimestamp) {
      const timestamp = parseInt(authTimestamp);
      const tokenAge = Date.now() - timestamp;

      // Only log in debug mode to reduce noise
      if (process.env.NODE_ENV === 'development' && Math.random() < 0.01) {
        logger.debug('getSubdomainAuth - Token age check:', {
          timestamp,
          tokenAge,
          tokenAgeMinutes: tokenAge / (60 * 1000),
          isExpired: tokenAge >= 24 * 60 * 60 * 1000,
        });
      }

      // Check if token is not too old (24 hours to match JWT expiry)
      if (tokenAge < 24 * 60 * 60 * 1000) {
        // Only log in debug mode to reduce noise
        if (process.env.NODE_ENV === 'development' && Math.random() < 0.01) {
          logger.debug('getSubdomainAuth - Returning localStorage auth data');
        }
        const authData = {
          accessToken,
          refreshToken: localStorage.getItem('refresh_token') || '',
          user: JSON.parse(userData),
          timestamp,
        };
        // Cache the result
        authCache = { data: authData, timestamp: Date.now() };
        return authData;
      } else {
        // Token expired, clearing localStorage
        clearSubdomainAuth();
        authCache = { data: null, timestamp: Date.now() };
      }
    }

    // Try sessionStorage for cross-domain access
    const subdomainAuth = sessionStorage.getItem('subdomain_auth');
    if (subdomainAuth) {
      const authData = JSON.parse(subdomainAuth);
      const tokenAge = Date.now() - authData.timestamp;

      if (tokenAge < 24 * 60 * 60 * 1000) {
        // Cache the result
        authCache = { data: authData, timestamp: Date.now() };
        return authData;
      }
    }

    // Try URL parameters (for initial subdomain access)
    const urlParams = new URLSearchParams(window.location.search);
    const authParam = urlParams.get('auth');

    if (authParam) {
      try {
        const decodedAuth = decodeURIComponent(authParam);
        const authData = JSON.parse(decodedAuth);

        const tokenAge = Date.now() - authData.timestamp;

        if (tokenAge < 24 * 60 * 60 * 1000) {
          // Store in sessionStorage for future use
          sessionStorage.setItem('subdomain_auth', JSON.stringify(authData));

          // Clean up URL
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete('auth');
          window.history.replaceState({}, '', newUrl.toString());

          // Cache the result
          authCache = { data: authData, timestamp: Date.now() };
          return authData;
        } else {
        }
      } catch (error) {
        logger.error(
          'getSubdomainAuth - Error parsing auth parameter:',
          error
        );
      }
    }

    // Cache null result
    authCache = { data: null, timestamp: Date.now() };
    return null;
  } catch (error) {
    logger.error('Error getting subdomain auth:', error as Error);
    // Cache null result
    authCache = { data: null, timestamp: Date.now() };
    return null;
  }
}

/**
 * Clear subdomain authentication data
 */
export function clearSubdomainAuth(): void {
  if (typeof window === 'undefined') return;

  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user_data');
  localStorage.removeItem('auth_timestamp');
  localStorage.removeItem('auth_method');
  sessionStorage.removeItem('subdomain_auth');
  
  // Clear cache
  authCache = null;
}

/**
 * Generate subdomain URL with authentication data
 */
export function generateSubdomainUrl(
  subdomain: string,
  path: string = '/dashboard'
): string {
  if (typeof window === 'undefined') return '';

  const authData = getSubdomainAuth();
  if (!authData) {
    return '';
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const subdomainUrl = `${baseUrl.replace('localhost:3000', `${subdomain}.localhost:3000`)}${path}`;

  const authParam = encodeURIComponent(JSON.stringify(authData));
  const finalUrl = `${subdomainUrl}?auth=${authParam}`;

  return finalUrl;
}
