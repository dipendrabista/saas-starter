/**
 * Email Verification Components Index
 *
 * Export all email verification components
 */

// Core components
export { EmailVerificationButton } from './EmailVerificationButton';
export { EmailVerificationStatus } from './EmailVerificationStatus';
export { EmailVerificationForm } from './EmailVerificationForm';
export { EmailVerificationAlert } from './EmailVerificationAlert';
export { EmailVerificationProvider } from './EmailVerificationProvider';

// Alert variants
export {
  EmailVerificationSuccessAlert,
  EmailVerificationErrorAlert,
  EmailVerificationInfoAlert,
  EmailVerificationWarningAlert,
} from './EmailVerificationAlert';

// Form variants
export {
  EmailVerificationPage,
  EmailVerificationModal,
  EmailVerificationGuard,
} from './EmailVerificationForm';

// Provider components
export {
  useEmailVerificationContext,
  withEmailVerification,
  EmailVerificationGuard as ProviderGuard,
  EmailVerificationStatus as ProviderStatus,
  EmailVerificationAutoCheck,
} from './EmailVerificationProvider';

// Re-export types
export type {
  EmailVerificationButtonProps,
  EmailVerificationStatusProps,
  EmailVerificationFormProps,
  EmailVerificationAlertProps,
  EmailVerificationProviderProps,
} from '../types';
