/**
 * Email Service
 *
 * Service for sending email verification emails
 */

import nodemailer from 'nodemailer';
import { EmailVerificationEmailData, EmailTemplate } from './types';
import { logger } from '@/lib/logger';

/**
 * Email transporter configuration
 */
function createEmailTransporter() {
  const transporter = nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  return transporter;
}

/**
 * Generate email verification template
 */
export function generateVerificationEmailTemplate(
  data: EmailVerificationEmailData
): EmailTemplate {
  const { name, verificationUrl, expiresAt, baseUrl } = data;

  const expiryTime = expiresAt.toLocaleString();
  const appName = process.env.APP_NAME || 'Your App';

  const subject = `Verify your email address - ${appName}`;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Email Verification</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          background-color: #f8f9fa;
        }
        .container {
          background-color: white;
          border-radius: 8px;
          padding: 40px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .logo {
          font-size: 24px;
          font-weight: bold;
          color: #2563eb;
          margin-bottom: 10px;
        }
        .title {
          font-size: 28px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 20px;
        }
        .content {
          margin-bottom: 30px;
        }
        .button {
          display: inline-block;
          background-color: #2563eb;
          color: white;
          padding: 12px 24px;
          text-decoration: none;
          border-radius: 6px;
          font-weight: 500;
          margin: 20px 0;
          transition: background-color 0.2s;
        }
        .button:hover {
          background-color: #1d4ed8;
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          font-size: 14px;
          color: #6b7280;
        }
        .warning {
          background-color: #fef3c7;
          border: 1px solid #f59e0b;
          border-radius: 6px;
          padding: 15px;
          margin: 20px 0;
          color: #92400e;
        }
        .link {
          color: #2563eb;
          word-break: break-all;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">${appName}</div>
        </div>
        
        <h1 class="title">Verify Your Email Address</h1>
        
        <div class="content">
          <p>Hi ${name},</p>
          
          <p>Thank you for signing up! To complete your registration and start using ${appName}, please verify your email address by clicking the button below:</p>
          
          <div style="text-align: center;">
            <a href="${verificationUrl}" class="button">Verify Email Address</a>
          </div>
          
          <p>If the button doesn't work, you can also copy and paste this link into your browser:</p>
          <p><a href="${verificationUrl}" class="link">${verificationUrl}</a></p>
          
          <div class="warning">
            <strong>Important:</strong> This verification link will expire on ${expiryTime}. If you don't verify your email within this time, you'll need to request a new verification email.
          </div>
          
          <p>If you didn't create an account with ${appName}, you can safely ignore this email.</p>
        </div>
        
        <div class="footer">
          <p>This email was sent to ${data.email}. If you have any questions, please contact our support team.</p>
          <p>&copy; ${new Date().getFullYear()} ${appName}. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Verify Your Email Address - ${appName}
    
    Hi ${name},
    
    Thank you for signing up! To complete your registration and start using ${appName}, please verify your email address by visiting the following link:
    
    ${verificationUrl}
    
    Important: This verification link will expire on ${expiryTime}. If you don't verify your email within this time, you'll need to request a new verification email.
    
    If you didn't create an account with ${appName}, you can safely ignore this email.
    
    This email was sent to ${data.email}. If you have any questions, please contact our support team.
    
    © ${new Date().getFullYear()} ${appName}. All rights reserved.
  `;

  return { subject, html, text };
}

/**
 * Send verification email
 */
export async function sendVerificationEmail(
  data: EmailVerificationEmailData
): Promise<void> {
  try {
    const transporter = createEmailTransporter();
    const template = generateVerificationEmailTemplate(data);

    const mailOptions = {
      from: {
        name: process.env.APP_NAME || 'Your App',
        address: process.env.SMTP_USER || 'noreply@yourapp.com',
      },
      to: data.email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    };

    const result = await transporter.sendMail(mailOptions);
    logger.info('Verification email sent successfully:', result.messageId);
  } catch (error) {
    logger.error('Failed to send verification email:', error as Error);
    throw new Error('Failed to send verification email');
  }
}

/**
 * Send resend verification email
 */
export async function sendResendVerificationEmail(
  data: EmailVerificationEmailData
): Promise<void> {
  try {
    const transporter = createEmailTransporter();

    const appName = process.env.APP_NAME || 'Your App';
    const subject = `Resend: Verify your email address - ${appName}`;

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Resend Email Verification</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: white;
            border-radius: 8px;
            padding: 40px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 24px;
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 10px;
          }
          .title {
            font-size: 28px;
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 20px;
          }
          .content {
            margin-bottom: 30px;
          }
          .button {
            display: inline-block;
            background-color: #2563eb;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 500;
            margin: 20px 0;
            transition: background-color 0.2s;
          }
          .button:hover {
            background-color: #1d4ed8;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 14px;
            color: #6b7280;
          }
          .warning {
            background-color: #fef3c7;
            border: 1px solid #f59e0b;
            border-radius: 6px;
            padding: 15px;
            margin: 20px 0;
            color: #92400e;
          }
          .link {
            color: #2563eb;
            word-break: break-all;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">${appName}</div>
          </div>
          
          <h1 class="title">Verify Your Email Address</h1>
          
          <div class="content">
            <p>Hi ${data.name},</p>
            
            <p>You requested a new verification email for your ${appName} account. To complete your registration, please verify your email address by clicking the button below:</p>
            
            <div style="text-align: center;">
              <a href="${data.verificationUrl}" class="button">Verify Email Address</a>
            </div>
            
            <p>If the button doesn't work, you can also copy and paste this link into your browser:</p>
            <p><a href="${data.verificationUrl}" class="link">${data.verificationUrl}</a></p>
            
            <div class="warning">
              <strong>Important:</strong> This verification link will expire on ${data.expiresAt.toLocaleString()}. If you don't verify your email within this time, you'll need to request a new verification email.
            </div>
            
            <p>If you didn't request this email, you can safely ignore it.</p>
          </div>
          
          <div class="footer">
            <p>This email was sent to ${data.email}. If you have any questions, please contact our support team.</p>
            <p>&copy; ${new Date().getFullYear()} ${appName}. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      Resend: Verify Your Email Address - ${appName}
      
      Hi ${data.name},
      
      You requested a new verification email for your ${appName} account. To complete your registration, please verify your email address by visiting the following link:
      
      ${data.verificationUrl}
      
      Important: This verification link will expire on ${data.expiresAt.toLocaleString()}. If you don't verify your email within this time, you'll need to request a new verification email.
      
      If you didn't request this email, you can safely ignore it.
      
      This email was sent to ${data.email}. If you have any questions, please contact our support team.
      
      © ${new Date().getFullYear()} ${appName}. All rights reserved.
    `;

    const mailOptions = {
      from: {
        name: appName,
        address: process.env.SMTP_USER || 'noreply@yourapp.com',
      },
      to: data.email,
      subject,
      html,
      text,
    };

    const result = await transporter.sendMail(mailOptions);
    logger.info(
      'Resend verification email sent successfully:',
      result.messageId
    );
  } catch (error) {
    logger.error('Failed to send resend verification email:', error as Error);
    throw new Error('Failed to send resend verification email');
  }
}

/**
 * Send verification success email
 */
export async function sendVerificationSuccessEmail(data: {
  email: string;
  name: string;
}): Promise<void> {
  try {
    const transporter = createEmailTransporter();

    const appName = process.env.APP_NAME || 'Your App';
    const subject = `Email verified successfully - ${appName}`;

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verified</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: white;
            border-radius: 8px;
            padding: 40px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 24px;
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 10px;
          }
          .title {
            font-size: 28px;
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 20px;
          }
          .content {
            margin-bottom: 30px;
          }
          .button {
            display: inline-block;
            background-color: #10b981;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 500;
            margin: 20px 0;
            transition: background-color 0.2s;
          }
          .button:hover {
            background-color: #059669;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 14px;
            color: #6b7280;
          }
          .success {
            background-color: #d1fae5;
            border: 1px solid #10b981;
            border-radius: 6px;
            padding: 15px;
            margin: 20px 0;
            color: #065f46;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">${appName}</div>
          </div>
          
          <h1 class="title">Email Verified Successfully!</h1>
          
          <div class="content">
            <p>Hi ${data.name},</p>
            
            <div class="success">
              <strong>Congratulations!</strong> Your email address has been successfully verified.
            </div>
            
            <p>You can now access all features of ${appName}. Welcome aboard!</p>
            
            <div style="text-align: center;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard" class="button">Go to Dashboard</a>
            </div>
            
            <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
          </div>
          
          <div class="footer">
            <p>This email was sent to ${data.email}.</p>
            <p>&copy; ${new Date().getFullYear()} ${appName}. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      Email Verified Successfully - ${appName}
      
      Hi ${data.name},
      
      Congratulations! Your email address has been successfully verified.
      
      You can now access all features of ${appName}. Welcome aboard!
      
      Visit your dashboard: ${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard
      
      If you have any questions or need assistance, please don't hesitate to contact our support team.
      
      This email was sent to ${data.email}.
      
      © ${new Date().getFullYear()} ${appName}. All rights reserved.
    `;

    const mailOptions = {
      from: {
        name: appName,
        address: process.env.SMTP_USER || 'noreply@yourapp.com',
      },
      to: data.email,
      subject,
      html,
      text,
    };

    const result = await transporter.sendMail(mailOptions);
    logger.info(
      'Verification success email sent successfully:',
      result.messageId
    );
  } catch (error) {
    logger.error('Failed to send verification success email:', error as Error);
    // Don't throw error for success email as it's not critical
  }
}

/**
 * Test email configuration
 */
export async function testEmailConfiguration(): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const transporter = createEmailTransporter();
    await transporter.verify();
    return { success: true };
  } catch (error) {
    logger.error('Email configuration test failed:', error as Error);
    return {
      success: false,
      error: (error as any)?.message || 'Email configuration test failed',
    };
  }
}
