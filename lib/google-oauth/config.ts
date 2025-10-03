/**
 * Google OAuth Configuration
 *
 * Reusable configuration management for Google OAuth
 */

import {
  GoogleOAuthConfig,
  GoogleOAuthEnv,
  GoogleOAuthConfigValidation,
} from './types';

/**
 * Default Google OAuth configuration
 */
export const DEFAULT_GOOGLE_OAUTH_CONFIG: Partial<GoogleOAuthConfig> = {
  scope: ['email', 'profile'],
  uxMode: 'popup',
};

/**
 * Get Google OAuth configuration from environment variables
 */
export function getGoogleOAuthConfigFromEnv(): GoogleOAuthConfig {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!clientId) {
    throw new Error('NEXT_PUBLIC_GOOGLE_CLIENT_ID is required');
  }

  return {
    clientId,
    clientSecret,
    redirectUri:
      redirectUri ||
      appUrl ||
      (typeof window !== 'undefined'
        ? window.location.origin
        : 'http://localhost:3000'),
    scope: ['email', 'profile'],
    uxMode: 'popup',
  };
}

/**
 * Create Google OAuth configuration with custom values
 */
export function createGoogleOAuthConfig(
  config: Partial<GoogleOAuthConfig>
): GoogleOAuthConfig {
  return {
    ...DEFAULT_GOOGLE_OAUTH_CONFIG,
    ...config,
  } as GoogleOAuthConfig;
}

/**
 * Validate Google OAuth configuration
 */
export function validateGoogleOAuthConfig(
  config: GoogleOAuthConfig
): GoogleOAuthConfigValidation {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Required fields
  if (!config.clientId) {
    errors.push('clientId is required');
  }

  if (!config.clientId?.includes('.apps.googleusercontent.com')) {
    warnings.push('clientId should be a valid Google OAuth client ID');
  }

  // Optional but recommended
  if (!config.redirectUri) {
    warnings.push('redirectUri is recommended for better security');
  }

  if (!config.scope || config.scope.length === 0) {
    warnings.push('scope should include at least email or profile');
  }

  // Validate scope
  const validScopes = ['email', 'profile', 'openid'];
  const invalidScopes = config.scope?.filter(
    (scope) => !validScopes.includes(scope)
  );
  if (invalidScopes && invalidScopes.length > 0) {
    warnings.push(`Invalid scopes detected: ${invalidScopes.join(', ')}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Get Google OAuth URLs for different environments
 */
export function getGoogleOAuthUrls(
  environment: 'development' | 'production' = 'development'
) {
  const baseUrls = {
    development: {
      auth: 'https://accounts.google.com',
      token: 'https://oauth2.googleapis.com/token',
      userInfo: 'https://www.googleapis.com/oauth2/v2/userinfo',
      revoke: 'https://oauth2.googleapis.com/revoke',
    },
    production: {
      auth: 'https://accounts.google.com',
      token: 'https://oauth2.googleapis.com/token',
      userInfo: 'https://www.googleapis.com/oauth2/v2/userinfo',
      revoke: 'https://oauth2.googleapis.com/revoke',
    },
  };

  return baseUrls[environment];
}

/**
 * Generate Google OAuth authorization URL
 */
export function generateGoogleOAuthUrl(
  config: GoogleOAuthConfig,
  state?: string
): string {
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri || window.location.origin,
    response_type: 'code',
    scope: config.scope?.join(' ') || 'email profile',
    access_type: 'offline',
    prompt: 'consent',
  });

  if (state) {
    params.append('state', state);
  }

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

/**
 * Environment-specific configuration helpers
 */
export const GoogleOAuthConfigHelpers = {
  /**
   * Get configuration for development
   */
  forDevelopment: (
    clientId: string,
    redirectUri?: string
  ): GoogleOAuthConfig => ({
    clientId,
    redirectUri: redirectUri || 'http://localhost:3000',
    scope: ['email', 'profile'],
    uxMode: 'popup',
  }),

  /**
   * Get configuration for production
   */
  forProduction: (
    clientId: string,
    redirectUri: string
  ): GoogleOAuthConfig => ({
    clientId,
    redirectUri,
    scope: ['email', 'profile'],
    uxMode: 'popup',
  }),

  /**
   * Get configuration with custom scopes
   */
  withScopes: (
    clientId: string,
    scopes: string[],
    redirectUri?: string
  ): GoogleOAuthConfig => ({
    clientId,
    redirectUri:
      redirectUri ||
      (typeof window !== 'undefined'
        ? window.location.origin
        : 'http://localhost:3000'),
    scope: scopes,
    uxMode: 'popup',
  }),

  /**
   * Get configuration for redirect mode
   */
  withRedirect: (clientId: string, redirectUri: string): GoogleOAuthConfig => ({
    clientId,
    redirectUri,
    scope: ['email', 'profile'],
    uxMode: 'redirect',
  }),
};
