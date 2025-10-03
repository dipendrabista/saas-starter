/**
 * Email Verification Template Examples
 *
 * Examples of email templates for verification emails
 */

// Example 1: Basic HTML Template
export const basicHtmlTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Verify Your Email</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #007bff; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; background: #f9f9f9; }
    .button { display: inline-block; background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{appName}}</h1>
    </div>
    <div class="content">
      <h2>Verify Your Email Address</h2>
      <p>Thank you for signing up! Please verify your email address by clicking the button below:</p>
      <a href="{{verificationLink}}" class="button">Verify Email Address</a>
      <p>This link will expire in {{expiryHours}} hours.</p>
      <p>If you didn't create an account, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>This email was sent from {{appName}}. If you have any questions, please contact support.</p>
    </div>
  </div>
</body>
</html>
`;

// Example 2: Modern Template with Branding
export const modernTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Welcome to {{appName}}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; background: white; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 20px; text-align: center; }
    .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
    .content { padding: 40px 20px; }
    .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; background: #f8f9fa; }
    .divider { height: 1px; background: #e9ecef; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">{{appName}}</div>
      <p>Welcome to our platform!</p>
    </div>
    <div class="content">
      <h2>Verify Your Email Address</h2>
      <p>Hi there!</p>
      <p>Thank you for signing up for {{appName}}. To complete your registration and start using our platform, please verify your email address by clicking the button below:</p>
      <div style="text-align: center;">
        <a href="{{verificationLink}}" class="button">Verify Email Address</a>
      </div>
      <p>This verification link will expire in {{expiryHours}} hours for security reasons.</p>
      <div class="divider"></div>
      <p><strong>Didn't create an account?</strong> If you didn't sign up for {{appName}}, you can safely ignore this email.</p>
    </div>
    <div class="footer">
      <p>This email was sent from {{appName}}.</p>
      <p>If you have any questions, please contact our support team.</p>
    </div>
  </div>
</body>
</html>
`;

// Example 3: Minimal Template
export const minimalTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Verify Your Email</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
    .button { display: inline-block; background: #000; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>Verify Your Email</h1>
  <p>Click the link below to verify your email address:</p>
  <a href="{{verificationLink}}" class="button">Verify Email</a>
  <p>This link expires in {{expiryHours}} hours.</p>
  <hr>
  <p style="color: #666; font-size: 12px;">{{appName}}</p>
</body>
</html>
`;

// Example 4: Professional Template
export const professionalTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Email Verification - {{appName}}</title>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background: #f4f4f4; }
    .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: #2c3e50; color: white; padding: 30px 20px; text-align: center; }
    .content { padding: 30px 20px; }
    .button { display: inline-block; background: #3498db; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; margin: 20px 0; font-weight: bold; }
    .footer { background: #ecf0f1; padding: 20px; text-align: center; color: #7f8c8d; font-size: 12px; }
    .highlight { background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{appName}}</h1>
      <p>Email Verification Required</p>
    </div>
    <div class="content">
      <h2>Welcome to {{appName}}!</h2>
      <p>Thank you for creating an account with us. To ensure the security of your account and to complete your registration, please verify your email address.</p>
      
      <div style="text-align: center;">
        <a href="{{verificationLink}}" class="button">Verify Email Address</a>
      </div>
      
      <div class="highlight">
        <p><strong>Important:</strong> This verification link will expire in {{expiryHours}} hours. If you don't verify your email within this time, you'll need to request a new verification email.</p>
      </div>
      
      <p>If you didn't create an account with {{appName}}, please ignore this email. Your email address will not be used for any purpose.</p>
      
      <p>If you're having trouble with the button above, you can copy and paste the following link into your browser:</p>
      <p style="word-break: break-all; color: #3498db;">{{verificationLink}}</p>
    </div>
    <div class="footer">
      <p>This email was sent from {{appName}}.</p>
      <p>For support, please contact us at support@{{appName}}.com</p>
    </div>
  </div>
</body>
</html>
`;

// Example 5: Mobile-Friendly Template
export const mobileFriendlyTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your Email</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; background: white; }
    .header { background: #007bff; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .button { display: block; background: #007bff; color: white; padding: 16px; text-decoration: none; border-radius: 8px; margin: 20px 0; text-align: center; font-weight: bold; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; background: #f8f9fa; }
    @media (max-width: 600px) {
      .container { margin: 0; }
      .content { padding: 15px; }
      .button { padding: 14px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{appName}}</h1>
    </div>
    <div class="content">
      <h2>Verify Your Email</h2>
      <p>Please verify your email address to complete your registration:</p>
      <a href="{{verificationLink}}" class="button">Verify Email Address</a>
      <p>This link expires in {{expiryHours}} hours.</p>
      <p>If you didn't create an account, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>{{appName}} - Email Verification</p>
    </div>
  </div>
</body>
</html>
`;

// Example 6: Dark Theme Template
export const darkThemeTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Verify Your Email</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #e9ecef; background: #212529; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; background: #343a40; }
    .header { background: #495057; color: white; padding: 30px 20px; text-align: center; }
    .content { padding: 30px 20px; }
    .button { display: inline-block; background: #0d6efd; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; margin: 20px 0; font-weight: bold; }
    .footer { background: #495057; padding: 20px; text-align: center; color: #adb5bd; font-size: 12px; }
    .highlight { background: #495057; padding: 15px; border-left: 4px solid #0d6efd; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{appName}}</h1>
      <p>Email Verification</p>
    </div>
    <div class="content">
      <h2>Welcome to {{appName}}!</h2>
      <p>Please verify your email address to complete your registration:</p>
      <div style="text-align: center;">
        <a href="{{verificationLink}}" class="button">Verify Email Address</a>
      </div>
      <div class="highlight">
        <p><strong>Note:</strong> This verification link will expire in {{expiryHours}} hours.</p>
      </div>
      <p>If you didn't create an account, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>This email was sent from {{appName}}.</p>
    </div>
  </div>
</body>
</html>
`;

// Example 7: Multi-language Template
export const multiLanguageTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Verify Your Email - {{appName}}</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #007bff; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .button { display: inline-block; background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
    .language-selector { text-align: center; margin: 20px 0; }
    .language-selector a { margin: 0 10px; color: #007bff; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{appName}}</h1>
    </div>
    <div class="content">
      <div class="language-selector">
        <a href="?lang=en">English</a> | 
        <a href="?lang=es">Español</a> | 
        <a href="?lang=fr">Français</a>
      </div>
      
      <h2>Verify Your Email Address</h2>
      <p>Thank you for signing up! Please verify your email address by clicking the button below:</p>
      <a href="{{verificationLink}}" class="button">Verify Email Address</a>
      <p>This link will expire in {{expiryHours}} hours.</p>
      <p>If you didn't create an account, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>This email was sent from {{appName}}.</p>
    </div>
  </div>
</body>
</html>
`;

// Example 8: Template with Social Media Links
export const socialMediaTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Welcome to {{appName}}</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #007bff; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .button { display: inline-block; background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
    .social-links { text-align: center; margin: 20px 0; }
    .social-links a { margin: 0 10px; color: #007bff; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{appName}}</h1>
    </div>
    <div class="content">
      <h2>Welcome to {{appName}}!</h2>
      <p>Thank you for signing up. Please verify your email address to complete your registration:</p>
      <a href="{{verificationLink}}" class="button">Verify Email Address</a>
      <p>This link will expire in {{expiryHours}} hours.</p>
      
      <div class="social-links">
        <p>Follow us on social media:</p>
        <a href="https://twitter.com/{{appName}}">Twitter</a> |
        <a href="https://facebook.com/{{appName}}">Facebook</a> |
        <a href="https://linkedin.com/company/{{appName}}">LinkedIn</a>
      </div>
    </div>
    <div class="footer">
      <p>This email was sent from {{appName}}.</p>
    </div>
  </div>
</body>
</html>
`;

// Example 9: Template with Unsubscribe Link
export const unsubscribeTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Verify Your Email - {{appName}}</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #007bff; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .button { display: inline-block; background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
    .unsubscribe { margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{appName}}</h1>
    </div>
    <div class="content">
      <h2>Verify Your Email Address</h2>
      <p>Thank you for signing up! Please verify your email address by clicking the button below:</p>
      <a href="{{verificationLink}}" class="button">Verify Email Address</a>
      <p>This link will expire in {{expiryHours}} hours.</p>
      <p>If you didn't create an account, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>This email was sent from {{appName}}.</p>
      <div class="unsubscribe">
        <p>If you no longer wish to receive these emails, you can <a href="{{unsubscribeLink}}">unsubscribe here</a>.</p>
      </div>
    </div>
  </div>
</body>
</html>
`;

// Example 10: Template with Company Information
export const companyInfoTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Welcome to {{appName}}</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #007bff; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .button { display: inline-block; background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
    .company-info { background: #f8f9fa; padding: 15px; border-radius: 4px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{appName}}</h1>
    </div>
    <div class="content">
      <h2>Welcome to {{appName}}!</h2>
      <p>Thank you for signing up. Please verify your email address to complete your registration:</p>
      <a href="{{verificationLink}}" class="button">Verify Email Address</a>
      <p>This link will expire in {{expiryHours}} hours.</p>
      
      <div class="company-info">
        <h3>About {{appName}}</h3>
        <p>{{appName}} is a leading platform that helps you achieve your goals. We're committed to providing you with the best experience possible.</p>
        <p><strong>Contact Information:</strong></p>
        <p>Email: support@{{appName}}.com<br>
        Phone: +1 (555) 123-4567<br>
        Address: 123 Main St, City, State 12345</p>
      </div>
    </div>
    <div class="footer">
      <p>This email was sent from {{appName}}.</p>
    </div>
  </div>
</body>
</html>
`;

// Template configuration object
export const templateConfig = {
  basic: {
    name: 'Basic Template',
    template: basicHtmlTemplate,
    subject: 'Verify Your Email Address',
  },
  modern: {
    name: 'Modern Template',
    template: modernTemplate,
    subject: 'Welcome to {{appName}} - Verify Your Email',
  },
  minimal: {
    name: 'Minimal Template',
    template: minimalTemplate,
    subject: 'Verify Your Email',
  },
  professional: {
    name: 'Professional Template',
    template: professionalTemplate,
    subject: 'Email Verification - {{appName}}',
  },
  mobile: {
    name: 'Mobile-Friendly Template',
    template: mobileFriendlyTemplate,
    subject: 'Verify Your Email - {{appName}}',
  },
  dark: {
    name: 'Dark Theme Template',
    template: darkThemeTemplate,
    subject: 'Verify Your Email - {{appName}}',
  },
  multilingual: {
    name: 'Multi-language Template',
    template: multiLanguageTemplate,
    subject: 'Verify Your Email - {{appName}}',
  },
  social: {
    name: 'Social Media Template',
    template: socialMediaTemplate,
    subject: 'Welcome to {{appName}} - Verify Your Email',
  },
  unsubscribe: {
    name: 'Unsubscribe Template',
    template: unsubscribeTemplate,
    subject: 'Verify Your Email - {{appName}}',
  },
  company: {
    name: 'Company Info Template',
    template: companyInfoTemplate,
    subject: 'Welcome to {{appName}} - Verify Your Email',
  },
};

// Usage example
export function getTemplate(templateName: keyof typeof templateConfig) {
  return templateConfig[templateName];
}

// Template variables
export const templateVariables = {
  appName: 'Your App Name',
  verificationLink: 'https://yourapp.com/verify?token=abc123',
  expiryHours: '24',
  unsubscribeLink: 'https://yourapp.com/unsubscribe?token=xyz789',
};

// Function to render template with variables
export function renderTemplate(
  template: string,
  variables: Record<string, string>
): string {
  let rendered = template;

  Object.entries(variables).forEach(([key, value]) => {
    const placeholder = `{{${key}}}`;
    rendered = rendered.replace(new RegExp(placeholder, 'g'), value);
  });

  return rendered;
}
