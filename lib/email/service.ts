/**
 * Email Service
 *
 * Main email service that handles sending transactional emails.
 * Supports multiple providers and templates.
 */

import { ResendProvider } from './providers/resend';
import { SMTPProvider } from './providers/smtp';
import { emailConfig } from './config';
import {
  EmailProvider,
  SendEmailParams,
  EmailResult,
  WelcomeEmailData,
  PasswordResetEmailData,
  UserInvitationEmailData,
  TeamInviteEmailData,
  BillingReminderEmailData,
  SubscriptionChangeEmailData,
} from './types';
import { getWelcomeEmailHtml } from './templates/welcome';
import { getPasswordResetEmailHtml } from './templates/password-reset';
import { getUserInvitationEmailHtml } from './templates/user-invitation';
import { getTeamInviteEmailHtml } from './templates/team-invite';
import { logger } from '@/lib/logger';

class EmailService {
  private provider: EmailProvider;

  constructor() {
    this.provider = this.createProvider();
  }

  private createProvider(): EmailProvider {
    switch (emailConfig.provider) {
      case 'resend':
        if (!emailConfig.apiKey) {
          throw new Error('Resend API key is required');
        }
        return new ResendProvider(
          emailConfig.apiKey,
          emailConfig.fromEmail,
          emailConfig.fromName
        );

      case 'smtp':
        if (!emailConfig.smtp) {
          throw new Error('SMTP configuration is required');
        }
        return new SMTPProvider(
          emailConfig.smtp,
          emailConfig.fromEmail,
          emailConfig.fromName
        );

      default:
        throw new Error(`Unsupported email provider: ${emailConfig.provider}`);
    }
  }

  /**
   * Send a welcome email to a new user
   */
  async sendWelcomeEmail(data: WelcomeEmailData): Promise<EmailResult> {
    const html = getWelcomeEmailHtml(data);
    const text = this.generateTextFromHtml(html);

    return this.sendEmail({
      to: data.email as string,
      subject: `Welcome to ${data.tenantName}!`,
      html,
      text,
      tags: [
        { name: 'type', value: 'welcome' },
        { name: 'tenant', value: data.tenantName },
      ],
    });
  }

  /**
   * Send a password reset email
   */
  async sendPasswordResetEmail(
    data: PasswordResetEmailData
  ): Promise<EmailResult> {
    const html = getPasswordResetEmailHtml(data);
    const text = this.generateTextFromHtml(html);

    return this.sendEmail({
      to: data.email as string,
      subject: 'Reset your password',
      html,
      text,
      tags: [
        { name: 'type', value: 'password-reset' },
        { name: 'tenant', value: data.tenantName },
      ],
    });
  }

  /**
   * Send a user invitation email
   */
  async sendUserInvitationEmail(
    data: UserInvitationEmailData
  ): Promise<EmailResult> {
    const html = getUserInvitationEmailHtml(data);
    const text = this.generateTextFromHtml(html);

    return this.sendEmail({
      to: data.email as string,
      subject: `You've been invited to join ${data.tenantName}`,
      html,
      text,
      tags: [
        { name: 'type', value: 'invitation' },
        { name: 'tenant', value: data.tenantName },
        { name: 'role', value: data.role },
      ],
    });
  }

  /**
   * Send a team invitation email
   */
  async sendTeamInviteEmail(data: TeamInviteEmailData): Promise<EmailResult> {
    logger.info('Email Service - Team invite data:', {
      email: data.email,
      organizationName: data.organizationName,
      inviterName: data.inviterName,
      inviteUrl: data.inviteUrl,
      expiresIn: data.expiresIn,
    });

    const html = getTeamInviteEmailHtml(data);
    const text = this.generateTextFromHtml(html);

    return this.sendEmail({
      to: data.email as string,
      subject: `You're invited to join ${data.organizationName}`,
      html,
      text,
      tags: [
        { name: 'type', value: 'team-invite' },
        { name: 'organization', value: data.organizationName },
      ],
    });
  }

  /**
   * Send a billing reminder email
   */
  async sendBillingReminderEmail(
    data: BillingReminderEmailData
  ): Promise<EmailResult> {
    const html = this.generateBillingReminderHtml(data);
    const text = this.generateTextFromHtml(html);

    return this.sendEmail({
      to: data.email as string,
      subject: `Payment reminder for ${data.planName}`,
      html,
      text,
      tags: [
        { name: 'type', value: 'billing-reminder' },
        { name: 'tenant', value: data.tenantName },
      ],
    });
  }

  /**
   * Send a subscription change notification email
   */
  async sendSubscriptionChangeEmail(
    data: SubscriptionChangeEmailData
  ): Promise<EmailResult> {
    const html = this.generateSubscriptionChangeHtml(data);
    const text = this.generateTextFromHtml(html);

    return this.sendEmail({
      to: data.email as string,
      subject: 'Your subscription has been updated',
      html,
      text,
      tags: [
        { name: 'type', value: 'subscription-change' },
        { name: 'tenant', value: data.tenantName },
      ],
    });
  }

  /**
   * Send a custom email
   */
  async sendEmail(params: SendEmailParams): Promise<EmailResult> {
    try {
      const result = await this.provider.sendEmail(params);
      return result;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';

      return {
        success: false,
        error: errorMessage,
        provider: emailConfig.provider,
      };
    }
  }

  /**
   * Generate billing reminder email HTML
   */
  private generateBillingReminderHtml(data: BillingReminderEmailData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Payment Reminder</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 20px 0; border-bottom: 2px solid #e5e7eb; }
            .content { padding: 30px 0; }
            .button { display: inline-block; background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .footer { text-align: center; padding: 20px 0; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Payment Reminder</h1>
          </div>
          <div class="content">
            <h2>Hello ${data.userName},</h2>
            <p>This is a friendly reminder that your ${data.planName} subscription payment of ${data.amount} is due on ${data.dueDate}.</p>
            <div style="text-align: center;">
              <a href="${data.billingUrl}" class="button">Pay Now</a>
            </div>
            <p>If you have any questions about your billing, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>This is an automated payment reminder from ${data.tenantName}.</p>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Generate subscription change email HTML
   */
  private generateSubscriptionChangeHtml(
    data: SubscriptionChangeEmailData
  ): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Subscription Updated</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 20px 0; border-bottom: 2px solid #e5e7eb; }
            .content { padding: 30px 0; }
            .button { display: inline-block; background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .footer { text-align: center; padding: 20px 0; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Subscription Updated</h1>
          </div>
          <div class="content">
            <h2>Hello ${data.userName},</h2>
            <p>Your subscription has been updated from ${data.oldPlan} to ${data.newPlan}.</p>
            <p>This change will take effect on ${data.effectiveDate}.</p>
            <div style="text-align: center;">
              <a href="${data.billingUrl}" class="button">View Billing Details</a>
            </div>
            <p>If you have any questions about this change, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>This is an automated notification from ${data.tenantName}.</p>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Generate plain text from HTML (basic implementation)
   */
  private generateTextFromHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
}

// Export singleton instance
export const emailService = new EmailService();
export default emailService;
