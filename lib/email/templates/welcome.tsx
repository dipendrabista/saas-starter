/**
 * Welcome Email Template
 * 
 * React component for welcome email template.
 * Can be rendered to HTML for email sending.
 */

import React from 'react';
import { WelcomeEmailData } from '../types';

interface WelcomeEmailProps {
  data: WelcomeEmailData;
}

export const WelcomeEmail: React.FC<WelcomeEmailProps> = ({ data }) => {
  const { userName, tenantName, loginUrl, supportEmail } = data;

  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Welcome to {tenantName}!</title>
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
              background-color: #3b82f6;
              color: white;
              padding: 12px 24px;
              text-decoration: none;
              border-radius: 6px;
              font-weight: 600;
              margin: 20px 0;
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
          <h1>Welcome to {tenantName}!</h1>
        </div>
        
        <div className="content">
          <h2>Hello {userName},</h2>
          
          <p>
            Welcome to {tenantName}! We're excited to have you on board. 
            Your account has been successfully created and you can now access all the features.
          </p>
          
          <p>
            To get started, please click the button below to log in to your account:
          </p>
          
          <div style={{ textAlign: 'center' }}>
            <a href={loginUrl} className="button">
              Log In to Your Account
            </a>
          </div>
          
          <p>
            If you have any questions or need assistance, please don't hesitate to 
            contact our support team at <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
          </p>
          
          <p>
            Best regards,<br />
            The {tenantName} Team
          </p>
        </div>
        
        <div className="footer">
          <p>
            This email was sent to you because you created an account with {tenantName}.
            If you didn't create this account, please ignore this email.
          </p>
        </div>
      </body>
    </html>
  );
};

export const getWelcomeEmailHtml = (data: WelcomeEmailData): string => {
  // In a real implementation, you would use a library like @react-email/render
  // to render the React component to HTML
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to ${data.tenantName}!</title>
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
            background-color: #3b82f6;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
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
          <h1>Welcome to ${data.tenantName}!</h1>
        </div>
        
        <div class="content">
          <h2>Hello ${data.userName},</h2>
          
          <p>
            Welcome to ${data.tenantName}! We're excited to have you on board. 
            Your account has been successfully created and you can now access all the features.
          </p>
          
          <p>
            To get started, please click the button below to log in to your account:
          </p>
          
          <div style="text-align: center;">
            <a href="${data.loginUrl}" class="button">
              Log In to Your Account
            </a>
          </div>
          
          <p>
            If you have any questions or need assistance, please don't hesitate to 
            contact our support team at <a href="mailto:${data.supportEmail}">${data.supportEmail}</a>.
          </p>
          
          <p>
            Best regards,<br />
            The ${data.tenantName} Team
          </p>
        </div>
        
        <div class="footer">
          <p>
            This email was sent to you because you created an account with ${data.tenantName}.
            If you didn't create this account, please ignore this email.
          </p>
        </div>
      </body>
    </html>
  `;
};
