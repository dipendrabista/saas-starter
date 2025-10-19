/**
 * Email Verification Types
 *
 * TypeScript types for email verification system
 */

export interface EmailVerificationToken {
  id: string;
  userId: string;
  token: string;
  email: string;
  expiresAt: Date;
  usedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailVerificationConfig {
  tokenExpiryHours: number;
  maxResendAttempts: number;
  resendCooldownMinutes: number;
  tokenLength: number;
  baseUrl: string;
}

export interface EmailVerificationRequest {
  email: string;
  userId?: string;
  resend?: boolean;
}

export interface EmailVerificationResponse {
  success: boolean;
  message: string;
  error?: string;
  tokenId?: string;
  expiresAt?: Date;
  canResend?: boolean;
  resendCooldown?: number;
}

export interface EmailVerificationState {
  isLoading: boolean;
  error: string | null;
  isVerified: boolean;
  isPending: boolean;
  canResend: boolean;
  resendCooldown: number;
  lastSentAt?: Date;
}

export interface EmailVerificationCallbacks {
  onSuccess?: (response: EmailVerificationResponse) => void;
  onError?: (error: string) => void;
  onLoading?: (loading: boolean) => void;
}

export interface EmailVerificationHookOptions
  extends EmailVerificationCallbacks {
  config?: Partial<EmailVerificationConfig>;
  autoCheck?: boolean;
  enableDebug?: boolean;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface EmailVerificationEmailData {
  email: string;
  name: string;
  verificationUrl: string;
  token: string;
  expiresAt: Date;
  baseUrl: string;
}

export interface RateLimitInfo {
  attempts: number;
  lastAttempt: Date;
  isBlocked: boolean;
  blockUntil?: Date;
}

export interface EmailVerificationStats {
  totalSent: number;
  totalVerified: number;
  totalExpired: number;
  totalFailed: number;
  lastSentAt?: Date;
  lastVerifiedAt?: Date;
}

export interface EmailVerificationValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// Component Props
export interface EmailVerificationButtonProps {
  email: string;
  userId?: string;
  onSuccess?: (response: EmailVerificationResponse) => void;
  onError?: (error: string) => void;
  className?: string;
  children?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export interface EmailVerificationStatusProps {
  email: string;
  userId?: string;
  showResendButton?: boolean;
  className?: string;
}

export interface EmailVerificationFormProps {
  onSuccess?: (response: EmailVerificationResponse) => void;
  onError?: (error: string) => void;
  className?: string;
  showEmailInput?: boolean;
  defaultEmail?: string;
}

// API Response types
export interface EmailVerificationApiResponse {
  success: boolean;
  message: string;
  error?: string;
  data?: {
    tokenId?: string;
    expiresAt?: string;
    canResend?: boolean;
    resendCooldown?: number;
    isVerified?: boolean;
    isPending?: boolean;
  };
}

// Database interfaces
export interface EmailVerificationUser {
  id: string;
  email: string;
  name: string;
  isVerified: boolean;
  emailVerifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailVerificationService {
  findUserByEmail: (email: string) => Promise<EmailVerificationUser | null>;
  findUserById: (id: string) => Promise<EmailVerificationUser | null>;
  createUser: (
    userData: Partial<EmailVerificationUser>
  ) => Promise<EmailVerificationUser>;
  updateUser: (
    id: string,
    userData: Partial<EmailVerificationUser>
  ) => Promise<EmailVerificationUser>;
  createVerificationToken: (
    tokenData: Partial<EmailVerificationToken>
  ) => Promise<EmailVerificationToken>;
  findVerificationToken: (
    token: string
  ) => Promise<EmailVerificationToken | null>;
  updateVerificationToken: (
    id: string,
    tokenData: Partial<EmailVerificationToken>
  ) => Promise<EmailVerificationToken>;
  deleteVerificationToken: (id: string) => Promise<void>;
  getRateLimitInfo: (email: string) => Promise<RateLimitInfo>;
  updateRateLimitInfo: (email: string, info: RateLimitInfo) => Promise<void>;
  getVerificationStats: (userId?: string) => Promise<EmailVerificationStats>;
}

// Environment variables interface
export interface EmailVerificationEnv {
  EMAIL_VERIFICATION_SECRET: string;
  EMAIL_VERIFICATION_EXPIRY_HOURS?: string;
  EMAIL_VERIFICATION_MAX_RESEND?: string;
  EMAIL_VERIFICATION_COOLDOWN_MINUTES?: string;
  NEXT_PUBLIC_APP_URL: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_USER?: string;
  SMTP_PASSWORD?: string;
}

// Utility types
export type EmailVerificationStatus =
  | 'pending'
  | 'verified'
  | 'expired'
  | 'failed';
export type EmailVerificationAction = 'send' | 'verify' | 'resend' | 'check';

// Error types
export interface EmailVerificationError {
  code: string;
  message: string;
  details?: unknown;
  timestamp: Date;
}

// Configuration validation
export interface EmailVerificationConfigValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}
