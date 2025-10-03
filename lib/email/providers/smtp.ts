/**
 * SMTP Email Provider
 *
 * Implementation of email provider using SMTP.
 * Supports Gmail, Outlook, and other SMTP services.
 */

import nodemailer from 'nodemailer';
import { EmailProvider, SendEmailParams, EmailResult } from '../types';

export class SMTPProvider implements EmailProvider {
  private transporter: nodemailer.Transporter;
  private fromEmail: string;
  private fromName: string;

  constructor(
    smtpConfig: {
      host: string;
      port: number;
      secure: boolean;
      auth: {
        user: string;
        pass: string;
      };
    },
    fromEmail: string,
    fromName: string
  ) {
    this.transporter = nodemailer.createTransport({
      host: smtpConfig.host,
      port: smtpConfig.port,
      secure: smtpConfig.secure,
      auth: smtpConfig.auth,
    });
    this.fromEmail = fromEmail;
    this.fromName = fromName;
  }

  async sendEmail(params: SendEmailParams): Promise<EmailResult> {
    try {
      const mailOptions = {
        from: params.from || `${this.fromName} <${this.fromEmail}>`,
        to: Array.isArray(params.to) ? params.to.join(', ') : params.to,
        subject: params.subject,
        html: params.html,
        text: params.text,
        replyTo: params.replyTo,
        cc: Array.isArray(params.cc) ? params.cc.join(', ') : params.cc,
        bcc: Array.isArray(params.bcc) ? params.bcc.join(', ') : params.bcc,
        attachments: params.attachments?.map((att) => ({
          filename: att.filename,
          content: att.content,
          contentType: att.contentType,
          cid: att.cid,
        })),
        headers: params.metadata,
      };

      const result = await this.transporter.sendMail(mailOptions);

      return {
        success: true,
        messageId: result.messageId,
        provider: 'smtp',
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        provider: 'smtp',
      };
    }
  }
}
