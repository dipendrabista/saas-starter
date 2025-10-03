/**
 * Password Reset Email Template
 * 
 * React component for password reset email template.
 */

import React from 'react';
import { PasswordResetEmailData } from '../types';

interface PasswordResetEmailProps {
  data: PasswordResetEmailData;
}

export const PasswordResetEmail: React.FC<PasswordResetEmailProps> = ({ data }) => {
  const { userName, resetUrl, expiresIn } = data;

  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Reset Your Password</title>
        <style>
          {`
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              text-align: center;
              padding: 20px 0;
              border-bottom: 2px solid #e5e7eb;
            }
            .content {
              padding: 30px 0;
            }
            .button {
              display: inline-block;
              background-color: #dc2626;
              color: white;
              padding: 12px 24px;
              text-decoration: none;
              border-radius: 6px;
              font-weight: 600;
              margin: 20px 0;
            }
            .warning {
              background-color: #fef2f2;
              border: 1px solid #fecaca;
              border-radius: 6px;
              padding: 16px;
              margin: 20px 0;
              color: #991b1b;
            }
            .footer {
              text-align: center;
              padding: 20px 0;
              border-top: 1px solid #e5e7eb;
              color: #6b7280;
              font-size: 14px;
            }
          `}
        </style>
      </head>
      <body>
        <div className="header">
          <h1>Password Reset Request</h1>
        </div>
        
        <div className="content">
          <h2>Hello {userName},</h2>
          
          <p>
            We received a request to reset your password. If you made this request, 
            click the button below to reset your password:
          </p>
          
          <div style={{ textAlign: 'center' }}>
            <a href={resetUrl} className="button">
              Reset Your Password
            </a>
          </div>
          
          <div className="warning">
            <strong>Important:</strong> This link will expire in {expiresIn}. 
            If you don't reset your password within this time, you'll need to request a new reset link.
          </div>
          
          <p>
            If you didn't request a password reset, please ignore this email. 
            Your password will remain unchanged.
          </p>
          
          <p>
            For security reasons, this link can only be used once. If you need to reset 
            your password again, please request a new reset link.
          </p>
          
          <p>
            If you're having trouble with the button above, copy and paste the URL below into your web browser:
          </p>
          
          <p style={{ wordBreak: 'break-all', color: '#6b7280' }}>
            {resetUrl}
          </p>
        </div>
        
        <div className="footer">
          <p>
            This email was sent because a password reset was requested for your account.
            If you didn't make this request, please contact support immediately.
          </p>
        </div>
      </body>
    </html>
  );
};

export const getPasswordResetEmailHtml = (data: PasswordResetEmailData): string => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            text-align: center;
            padding: 20px 0;
            border-bottom: 2px solid #e5e7eb;
          }
          .content {
            padding: 30px 0;
          }
          .button {
            display: inline-block;
            background-color: #dc2626;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
          }
          .warning {
            background-color: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 6px;
            padding: 16px;
            margin: 20px 0;
            color: #991b1b;
          }
          .footer {
            text-align: center;
            padding: 20px 0;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Password Reset Request</h1>
        </div>
        
        <div class="content">
          <h2>Hello ${data.userName},</h2>
          
          <p>
            We received a request to reset your password. If you made this request, 
            click the button below to reset your password:
          </p>
          
          <div style="text-align: center;">
            <a href="${data.resetUrl}" class="button">
              Reset Your Password
            </a>
          </div>
          
          <div class="warning">
            <strong>Important:</strong> This link will expire in ${data.expiresIn}. 
            If you don't reset your password within this time, you'll need to request a new reset link.
          </div>
          
          <p>
            If you didn't request a password reset, please ignore this email. 
            Your password will remain unchanged.
          </p>
          
          <p>
            For security reasons, this link can only be used once. If you need to reset 
            your password again, please request a new reset link.
          </p>
          
          <p>
            If you're having trouble with the button above, copy and paste the URL below into your web browser:
          </p>
          
          <p style="word-break: break-all; color: #6b7280;">
            ${data.resetUrl}
          </p>
        </div>
        
        <div class="footer">
          <p>
            This email was sent because a password reset was requested for your account.
            If you didn't make this request, please contact support immediately.
          </p>
        </div>
      </body>
    </html>
  `;
};
