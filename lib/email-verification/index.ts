/**
 * Email Verification Module
 *
 * Main entry point for the email verification library
 */

// Core functionality
export * from './types';
export * from './utils';
export * from './api-handler';
export * from './email-service';
export * from './useEmailVerification';

// Components
export * from './components';

// Re-export everything for convenience
export {
  generateVerificationToken,
  validateVerificationToken,
  createVerificationLink,
  parseVerificationLink,
  isTokenExpired,
  formatTokenExpiry,
} from './utils';

export {
  EmailVerificationAPIHandler,
  createEmailVerificationAPIHandler,
} from './api-handler';

export { EmailService, createEmailService } from './email-service';

export {
  useEmailVerification,
  useEmailVerificationSimple,
} from './useEmailVerification';
