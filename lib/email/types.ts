/**
 * Email Service Types
 *
 * Defines TypeScript interfaces for the email service functionality.
 * Supports multiple email providers (Resend, SendGrid, SMTP).
 */

export interface EmailProvider {
  sendEmail(params: SendEmailParams): Promise<EmailResult>;
}

export interface SendEmailParams {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
  attachments?: EmailAttachment[];
  tags?: EmailTag[];
  metadata?: Record<string, string>;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  provider?: string;
}

export interface EmailAttachment {
  filename: string;
  content: Buffer | string;
  contentType?: string;
  disposition?: 'attachment' | 'inline';
  cid?: string;
}

export interface EmailTag {
  name: string;
  value: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  html: string;
  text?: string;
  variables: string[];
}

export interface EmailTemplateData {
  [key: string]: string | number | boolean;
}

// Email template types
export interface WelcomeEmailData extends EmailTemplateData {
  userName: string;
  loginUrl: string;
  supportEmail: string;
}

export interface PasswordResetEmailData extends EmailTemplateData {
  email: string;
  userName: string;
  resetUrl: string;
  expiresIn: string;
  tenantName?: string;
}

export interface UserInvitationEmailData extends EmailTemplateData {
  inviterName: string;
  tenantName: string;
  invitationUrl: string;
  role: string;
  expiresIn: string;
}

export interface TeamInviteEmailData extends EmailTemplateData {
  organizationName: string;
  inviterName: string;
  inviteUrl: string;
  expiresIn: string;
}

export interface BillingReminderEmailData extends EmailTemplateData {
  userName: string;
  planName: string;
  amount: string;
  dueDate: string;
  billingUrl: string;
}

export interface SubscriptionChangeEmailData extends EmailTemplateData {
  userName: string;
  oldPlan: string;
  newPlan: string;
  effectiveDate: string;
  billingUrl: string;
}

// Email configuration
export interface EmailConfig {
  provider: 'resend' | 'sendgrid' | 'smtp';
  apiKey?: string;
  fromEmail: string;
  fromName: string;
  replyTo?: string;
  smtp?: {
    host: string;
    port: number;
    secure: boolean;
    auth: {
      user: string;
      pass: string;
    };
  };
}

// Email queue for background processing
export interface EmailQueueItem {
  id: string;
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  templateId?: string;
  templateData?: EmailTemplateData;
  priority: 'low' | 'normal' | 'high';
  scheduledAt?: Date;
  attempts: number;
  maxAttempts: number;
  status: 'pending' | 'processing' | 'sent' | 'failed';
  createdAt: Date;
  updatedAt: Date;
  error?: string;
}
