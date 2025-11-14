/**
 * Email Service Module
 * 
 * Main entry point for the email service functionality.
 * Provides a clean API for sending transactional emails.
 */

export { emailService, default as EmailService } from './service';

// Export sendEmail function for easy use
export const sendEmail = async (params: any) => {
  const service = new (await import('./service')).default();
  return service.sendEmail(params);
};
export { emailConfig, EMAIL_TEMPLATES, EMAIL_RATE_LIMITS, EMAIL_RETRY_CONFIG } from './config';
export type {
  EmailProvider,
  SendEmailParams,
  EmailResult,
  EmailAttachment,
  EmailTag,
  EmailTemplate,
  EmailTemplateData,
  WelcomeEmailData,
  PasswordResetEmailData,
  UserInvitationEmailData,
  BillingReminderEmailData,
  SubscriptionChangeEmailData,
  EmailConfig,
  EmailQueueItem,
} from './types';

// Template exports
export { WelcomeEmail, getWelcomeEmailHtml } from './templates/welcome';
export { PasswordResetEmail, getPasswordResetEmailHtml } from './templates/password-reset';
export { UserInvitationEmail, getUserInvitationEmailHtml } from './templates/user-invitation';

// Provider exports
export { ResendProvider } from './providers/resend';
export { SMTPProvider } from './providers/smtp';
