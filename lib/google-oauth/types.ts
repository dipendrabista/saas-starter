/**
 * Google OAuth Types
 *
 * Reusable TypeScript types for Google OAuth integration
 */

export interface GoogleOAuthConfig {
  clientId: string;
  clientSecret?: string; // Optional for frontend-only usage
  redirectUri?: string;
  scope?: string[];
  uxMode?: 'popup' | 'redirect';
}

export interface GoogleUserInfo {
  id: string;
  email: string;
  name: string;
  picture?: string;
  verified_email: boolean;
  given_name?: string;
  family_name?: string;
  locale?: string;
}

export interface GoogleOAuthResponse {
  success: boolean;
  user?: GoogleUserInfo;
  accessToken?: string;
  refreshToken?: string;
  error?: string;
  message?: string;
}

export interface GoogleOAuthError {
  error: string;
  error_description?: string;
  error_uri?: string;
}

export interface GoogleTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

export interface GoogleOAuthState {
  isLoading: boolean;
  error: string | null;
  user: GoogleUserInfo | null;
  isAuthenticated: boolean;
}

export interface GoogleOAuthCallbacks {
  onSuccess?: (response: GoogleOAuthResponse) => void;
  onError?: (error: GoogleOAuthError) => void;
  onLoading?: (loading: boolean) => void;
}

export interface GoogleOAuthHookOptions extends GoogleOAuthCallbacks {
  config: GoogleOAuthConfig;
  autoLoad?: boolean;
  enableDebug?: boolean;
}

// Environment variables interface
export interface GoogleOAuthEnv {
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET?: string;
  NEXT_PUBLIC_GOOGLE_REDIRECT_URI?: string;
  NEXT_PUBLIC_APP_URL?: string;
}

// API Response types
export interface GoogleOAuthApiResponse {
  success: boolean;
  user?: {
    id: string;
    name: string;
    email: string;
    picture?: string;
    role?: string;
    isActive?: boolean;
    emailVerified?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    tenantId?: string;
  };
  accessToken?: string;
  message?: string;
  error?: string;
}

// Component Props
export interface GoogleOAuthButtonProps {
  config: GoogleOAuthConfig;
  onSuccess?: (response: GoogleOAuthResponse) => void;
  onError?: (error: GoogleOAuthError) => void;
  className?: string;
  children?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

// Utility types
export type GoogleOAuthScope =
  | 'email'
  | 'profile'
  | 'openid'
  | 'https://www.googleapis.com/auth/userinfo.email'
  | 'https://www.googleapis.com/auth/userinfo.profile';

export type GoogleOAuthUxMode = 'popup' | 'redirect';

// Configuration validation
export interface GoogleOAuthConfigValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}
