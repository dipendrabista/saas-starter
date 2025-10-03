/**
 * Team Invite Email Template
 * 
 * HTML template for team invitation emails
 */

import { TeamInviteEmailData } from '../types';

export function getTeamInviteEmailHtml(data: TeamInviteEmailData): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Team Invitation</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f8fafc;
    }
    .container {
      background-color: #ffffff;
      border-radius: 8px;
      padding: 40px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .logo {
      width: 60px;
      height: 60px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      margin: 0 auto 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 24px;
      font-weight: bold;
    }
    .title {
      font-size: 28px;
      font-weight: 700;
      color: #1a202c;
      margin: 0 0 10px 0;
    }
    .subtitle {
      font-size: 16px;
      color: #718096;
      margin: 0;
    }
    .content {
      margin-bottom: 30px;
    }
    .message {
      font-size: 16px;
      line-height: 1.6;
      color: #4a5568;
      margin-bottom: 20px;
    }
    .organization-info {
      background-color: #f7fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 20px;
      margin: 20px 0;
    }
    .organization-name {
      font-size: 18px;
      font-weight: 600;
      color: #2d3748;
      margin: 0 0 5px 0;
    }
    .inviter-info {
      font-size: 14px;
      color: #718096;
      margin: 0;
    }
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      text-decoration: none;
      padding: 16px 32px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 16px;
      text-align: center;
      margin: 20px 0;
      transition: transform 0.2s ease;
    }
    .cta-button:hover {
      transform: translateY(-1px);
    }
    .expiry-info {
      background-color: #fff5f5;
      border: 1px solid #fed7d7;
      border-radius: 6px;
      padding: 15px;
      margin: 20px 0;
    }
    .expiry-text {
      font-size: 14px;
      color: #c53030;
      margin: 0;
      text-align: center;
    }
    .footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 20px;
      margin-top: 30px;
      text-align: center;
    }
    .footer-text {
      font-size: 14px;
      color: #718096;
      margin: 0 0 10px 0;
    }
    .footer-link {
      color: #667eea;
      text-decoration: none;
    }
    .footer-link:hover {
      text-decoration: underline;
    }
    .security-note {
      background-color: #f0fff4;
      border: 1px solid #9ae6b4;
      border-radius: 6px;
      padding: 15px;
      margin: 20px 0;
    }
    .security-text {
      font-size: 14px;
      color: #22543d;
      margin: 0;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">S</div>
      <h1 class="title">You're Invited!</h1>
      <p class="subtitle">Join a team and start collaborating</p>
    </div>

    <div class="content">
      <p class="message">
        <strong>${data.inviterName}</strong> has invited you to join their organization on SaaS Starter.
      </p>

      <div class="organization-info">
        <h2 class="organization-name">${data.organizationName}</h2>
        <p class="inviter-info">Invited by ${data.inviterName}</p>
      </div>

      <p class="message">
        Click the button below to accept the invitation and join the team. You'll be able to collaborate with your team members and access all the organization's features.
      </p>

      <div style="text-align: center;">
        <a href="${data.inviteUrl}" class="cta-button">
          Accept Invitation
        </a>
      </div>

      <div class="expiry-info">
        <p class="expiry-text">
          ⏰ This invitation expires in ${data.expiresIn}
        </p>
      </div>

      <div class="security-note">
        <p class="security-text">
          🔒 This invitation was sent to ${data.email}. If you didn't expect this invitation, you can safely ignore this email.
        </p>
      </div>
    </div>

    <div class="footer">
      <p class="footer-text">
        If the button doesn't work, copy and paste this link into your browser:
      </p>
      <p class="footer-text">
        <a href="${data.inviteUrl}" class="footer-link">${data.inviteUrl}</a>
      </p>
      <p class="footer-text">
        Need help? Contact our support team at 
        <a href="mailto:support@saasstarter.com" class="footer-link">support@saasstarter.com</a>
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}
