/**
 * User Invitation Email Template
 * 
 * React component for user invitation email template.
 */

import React from 'react';
import { UserInvitationEmailData } from '../types';

interface UserInvitationEmailProps {
  data: UserInvitationEmailData;
}

export const UserInvitationEmail: React.FC<UserInvitationEmailProps> = ({ data }) => {
  const { inviterName, tenantName, invitationUrl, role, expiresIn } = data;

  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>You've been invited to join {tenantName}</title>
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
              background-color: #059669;
              color: white;
              padding: 12px 24px;
              text-decoration: none;
              border-radius: 6px;
              font-weight: 600;
              margin: 20px 0;
            }
            .role-badge {
              display: inline-block;
              background-color: #dbeafe;
              color: #1e40af;
              padding: 4px 12px;
              border-radius: 20px;
              font-size: 14px;
              font-weight: 500;
              text-transform: uppercase;
            }
            .info-box {
              background-color: #f0f9ff;
              border: 1px solid #bae6fd;
              border-radius: 6px;
              padding: 16px;
              margin: 20px 0;
              color: #0c4a6e;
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
          <h1>You've been invited!</h1>
        </div>
        
        <div className="content">
          <h2>Hello there!</h2>
          
          <p>
            <strong>{inviterName}</strong> has invited you to join <strong>{tenantName}</strong> 
            as a <span className="role-badge">{role}</span>.
          </p>
          
          <p>
            You'll have access to all the features and tools that {tenantName} has to offer. 
            Click the button below to accept the invitation and create your account:
          </p>
          
          <div style={{ textAlign: 'center' }}>
            <a href={invitationUrl} className="button">
              Accept Invitation
            </a>
          </div>
          
          <div className="info-box">
            <strong>What's next?</strong>
            <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
              <li>Click the button above to accept the invitation</li>
              <li>Create your account with a secure password</li>
              <li>Start collaborating with your team</li>
            </ul>
          </div>
          
          <p>
            <strong>Important:</strong> This invitation will expire in {expiresIn}. 
            If you don't accept it within this time, you'll need to request a new invitation.
          </p>
          
          <p>
            If you're having trouble with the button above, copy and paste the URL below into your web browser:
          </p>
          
          <p style={{ wordBreak: 'break-all', color: '#6b7280' }}>
            {invitationUrl}
          </p>
          
          <p>
            If you didn't expect this invitation or if you have any questions, 
            please contact {inviterName} directly.
          </p>
        </div>
        
        <div className="footer">
          <p>
            This invitation was sent by {inviterName} for {tenantName}.
            If you didn't expect this invitation, please ignore this email.
          </p>
        </div>
      </body>
    </html>
  );
};

export const getUserInvitationEmailHtml = (data: UserInvitationEmailData): string => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>You've been invited to join ${data.tenantName}</title>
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
            background-color: #059669;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
          }
          .role-badge {
            display: inline-block;
            background-color: #dbeafe;
            color: #1e40af;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 500;
            text-transform: uppercase;
          }
          .info-box {
            background-color: #f0f9ff;
            border: 1px solid #bae6fd;
            border-radius: 6px;
            padding: 16px;
            margin: 20px 0;
            color: #0c4a6e;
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
          <h1>You've been invited!</h1>
        </div>
        
        <div class="content">
          <h2>Hello there!</h2>
          
          <p>
            <strong>${data.inviterName}</strong> has invited you to join <strong>${data.tenantName}</strong> 
            as a <span class="role-badge">${data.role}</span>.
          </p>
          
          <p>
            You'll have access to all the features and tools that ${data.tenantName} has to offer. 
            Click the button below to accept the invitation and create your account:
          </p>
          
          <div style="text-align: center;">
            <a href="${data.invitationUrl}" class="button">
              Accept Invitation
            </a>
          </div>
          
          <div class="info-box">
            <strong>What's next?</strong>
            <ul style="margin: 8px 0; padding-left: 20px;">
              <li>Click the button above to accept the invitation</li>
              <li>Create your account with a secure password</li>
              <li>Start collaborating with your team</li>
            </ul>
          </div>
          
          <p>
            <strong>Important:</strong> This invitation will expire in ${data.expiresIn}. 
            If you don't accept it within this time, you'll need to request a new invitation.
          </p>
          
          <p>
            If you're having trouble with the button above, copy and paste the URL below into your web browser:
          </p>
          
          <p style="word-break: break-all; color: #6b7280;">
            ${data.invitationUrl}
          </p>
          
          <p>
            If you didn't expect this invitation or if you have any questions, 
            please contact ${data.inviterName} directly.
          </p>
        </div>
        
        <div class="footer">
          <p>
            This invitation was sent by ${data.inviterName} for ${data.tenantName}.
            If you didn't expect this invitation, please ignore this email.
          </p>
        </div>
      </body>
    </html>
  `;
};
