/**
 * Resend Email Provider
 * 
 * Implementation of email provider using Resend service.
 * Provides transactional email capabilities with high deliverability.
 */

import { Resend } from 'resend';
import { EmailProvider, SendEmailParams, EmailResult } from '../types';

export class ResendProvider implements EmailProvider {
  private resend: Resend;
  private fromEmail: string;
  private fromName: string;

  constructor(apiKey: string, fromEmail: string, fromName: string) {
    this.resend = new Resend(apiKey);
    this.fromEmail = fromEmail;
    this.fromName = fromName;
  }

  async sendEmail(params: SendEmailParams): Promise<EmailResult> {
    try {
      const { data, error } = await this.resend.emails.send({
        from: params.from || `${this.fromName} <${this.fromEmail}>`,
        to: Array.isArray(params.to) ? params.to : [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
        reply_to: params.replyTo,
        cc: Array.isArray(params.cc) ? params.cc : params.cc ? [params.cc] : undefined,
        bcc: Array.isArray(params.bcc) ? params.bcc : params.bcc ? [params.bcc] : undefined,
        attachments: params.attachments?.map(att => ({
          filename: att.filename,
          content: att.content,
          content_type: att.contentType,
          disposition: att.disposition,
          cid: att.cid,
        })),
        tags: params.tags?.map(tag => ({
          name: tag.name,
          value: tag.value,
        })),
        headers: params.metadata,
      });

      if (error) {
        return {
          success: false,
          error: error.message,
          provider: 'resend',
        };
      }

      return {
        success: true,
        messageId: data?.id,
        provider: 'resend',
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        provider: 'resend',
      };
    }
  }
}
