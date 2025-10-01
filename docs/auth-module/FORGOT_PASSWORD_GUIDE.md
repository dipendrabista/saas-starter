# Forgot Password System Guide

This guide explains the complete forgot password functionality implemented in the SaaS Starter application.

## Overview

The forgot password system provides a secure way for users to reset their passwords when they forget them. It includes:

- **Forgot Password Page** - Users enter their email to request a reset
- **Email Sending** - System sends a secure reset link via email
- **Reset Password Page** - Users can set a new password using the reset link
- **Token Validation** - Secure token-based password reset with expiration

## File Structure

```
app/
├── auth/
│   ├── forgot-password/
│   │   └── page.tsx              # Forgot password form
│   └── reset-password/
│       └── page.tsx              # Reset password form
└── api/
    └── auth/
        ├── forgot-password/
        │   └── route.ts          # API: Send reset email
        ├── validate-reset-token/
        │   └── route.ts          # API: Validate reset token
        └── reset-password/
            └── route.ts          # API: Reset password
```

## User Flow

### 1. Forgot Password Request

1. User clicks "Forgot your password?" on login page
2. User enters their email address
3. System validates email format
4. System sends reset email (if user exists)
5. User receives confirmation message

### 2. Password Reset

1. User clicks reset link in email
2. System validates the reset token
3. User enters new password (with confirmation)
4. System validates password strength
5. Password is updated and token is invalidated
6. User is redirected to login page

## Features

### ✅ **Security Features**
- **Token-based reset** - Secure random tokens for password reset
- **Token expiration** - Reset links expire after 1 hour
- **Password strength validation** - Enforces strong password requirements
- **Email enumeration protection** - Doesn't reveal if email exists
- **Token invalidation** - Tokens are invalidated after use

### ✅ **User Experience**
- **Responsive design** - Works on all devices
- **Real-time validation** - Immediate feedback on form errors
- **Loading states** - Clear feedback during API calls
- **Success/error messages** - Toast notifications for all actions
- **Password visibility toggle** - Show/hide password fields
- **Resend email option** - Users can request new reset links

### ✅ **Accessibility**
- **WCAG compliant** - Proper contrast and keyboard navigation
- **Screen reader support** - ARIA labels and semantic HTML
- **Focus management** - Proper focus handling
- **Error announcements** - Clear error messages

## API Endpoints

### POST `/api/auth/forgot-password`

Sends a password reset email to the user.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset email sent successfully."
}
```

### GET `/api/auth/validate-reset-token?token=...`

Validates a password reset token.

**Response:**
```json
{
  "success": true,
  "message": "Token is valid"
}
```

### POST `/api/auth/reset-password`

Resets the user's password using a valid token.

**Request Body:**
```json
{
  "token": "reset_token_here",
  "password": "new_password_here"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password has been reset successfully."
}
```

## Password Requirements

The system enforces strong password requirements:

- **Minimum 8 characters**
- **At least one uppercase letter**
- **At least one lowercase letter**
- **At least one number**
- **At least one special character** (`@$!%*?&`)

## Email Integration

### Current Implementation (Demo)

The current implementation includes mock email sending for demonstration purposes:

```typescript
const sendPasswordResetEmail = async (email: string, resetToken: string) => {
  console.log(`Password reset email would be sent to: ${email}`);
  console.log(`Reset URL: ${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`);
  return true; // Always succeeds for demo
};
```

### Production Integration

To integrate with a real email service, replace the mock function with:

#### Option 1: SendGrid
```typescript
import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

const sendPasswordResetEmail = async (email: string, resetToken: string) => {
  const msg = {
    to: email,
    from: process.env.FROM_EMAIL!,
    subject: 'Reset Your Password',
    html: `
      <h2>Reset Your Password</h2>
      <p>Click the link below to reset your password:</p>
      <a href="${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}">
        Reset Password
      </a>
      <p>This link will expire in 1 hour.</p>
    `,
  };
  
  await sgMail.send(msg);
  return true;
};
```

#### Option 2: Resend
```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const sendPasswordResetEmail = async (email: string, resetToken: string) => {
  await resend.emails.send({
    from: 'noreply@yourdomain.com',
    to: email,
    subject: 'Reset Your Password',
    html: `
      <h2>Reset Your Password</h2>
      <p>Click the link below to reset your password:</p>
      <a href="${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}">
        Reset Password
      </a>
      <p>This link will expire in 1 hour.</p>
    `,
  });
  return true;
};
```

#### Option 3: Nodemailer
```typescript
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendPasswordResetEmail = async (email: string, resetToken: string) => {
  await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to: email,
    subject: 'Reset Your Password',
    html: `
      <h2>Reset Your Password</h2>
      <p>Click the link below to reset your password:</p>
      <a href="${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}">
        Reset Password
      </a>
      <p>This link will expire in 1 hour.</p>
    `,
  });
  return true;
};
```

## Database Integration

### Current Implementation (Demo)

The current implementation uses mock functions for demonstration:

```typescript
// Mock token storage
async function storeResetToken(email: string, token: string, expiresAt: Date) {
  console.log(`Storing reset token for ${email}: ${token}, expires at: ${expiresAt}`);
}

// Mock user lookup
async function checkUserExists(email: string): Promise<boolean> {
  const mockUsers = ['test@example.com', 'admin@example.com'];
  return mockUsers.includes(email.toLowerCase());
}
```

### Production Database Schema

For production, add these tables to your Prisma schema:

```prisma
model PasswordResetToken {
  id        String   @id @default(cuid())
  email     String
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
  used      Boolean  @default(false)

  @@map("password_reset_tokens")
}
```

### Production Database Functions

```typescript
import { prisma } from '@/lib/db';

// Store reset token
async function storeResetToken(email: string, token: string, expiresAt: Date) {
  await prisma.passwordResetToken.create({
    data: {
      email,
      token,
      expiresAt,
    },
  });
}

// Validate reset token
async function validateResetToken(token: string) {
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { token },
  });

  if (!resetToken || resetToken.used || resetToken.expiresAt < new Date()) {
    return { valid: false };
  }

  return { valid: true, email: resetToken.email };
}

// Invalidate reset token
async function invalidateResetToken(token: string) {
  await prisma.passwordResetToken.update({
    where: { token },
    data: { used: true },
  });
}

// Update user password
async function updateUserPassword(email: string, hashedPassword: string) {
  await prisma.user.update({
    where: { email },
    data: { password: hashedPassword },
  });
}
```

## Environment Variables

Add these environment variables to your `.env.local`:

```env
# Email Service (choose one)
SENDGRID_API_KEY=your_sendgrid_api_key
RESEND_API_KEY=your_resend_api_key
EMAIL_USER=your_email_user
EMAIL_PASS=your_email_password

# Email Configuration
FROM_EMAIL=noreply@yourdomain.com
NEXTAUTH_URL=http://localhost:3000

# Database (if using production database)
DATABASE_URL=your_database_url
```

## Testing

### Test the Forgot Password Flow

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Navigate to login page:**
   ```
   http://localhost:3000/auth/login
   ```

3. **Click "Forgot your password?"**

4. **Enter a test email:**
   ```
   test@example.com
   ```

5. **Check console logs** for the reset email details

6. **Use the reset URL** from console logs to test password reset

### Test Credentials

Use these test emails for the forgot password flow:
- `test@example.com`
- `admin@example.com`
- `user@example.com`

## Security Considerations

### ✅ **Implemented Security Measures**

1. **Token Security**
   - 32-character random tokens
   - Token expiration (1 hour)
   - Single-use tokens
   - Secure token generation

2. **Password Security**
   - Strong password requirements
   - Bcrypt hashing (12 salt rounds)
   - Password confirmation

3. **Email Security**
   - No email enumeration
   - Secure reset links
   - Clear expiration messaging

4. **Rate Limiting** (Recommended)
   - Implement rate limiting for forgot password requests
   - Prevent brute force attacks
   - Limit reset attempts per email

### 🔒 **Additional Security Recommendations**

1. **Rate Limiting**
   ```typescript
   import rateLimit from 'express-rate-limit';

   const forgotPasswordLimiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 3, // limit each IP to 3 requests per windowMs
     message: 'Too many password reset requests, please try again later.',
   });
   ```

2. **CAPTCHA Integration**
   - Add CAPTCHA to forgot password form
   - Prevent automated attacks
   - Use services like reCAPTCHA

3. **Audit Logging**
   - Log all password reset attempts
   - Monitor for suspicious activity
   - Track failed attempts

4. **Email Templates**
   - Professional email templates
   - Clear instructions
   - Security warnings

## Troubleshooting

### Common Issues

1. **Email not sending**
   - Check email service configuration
   - Verify API keys
   - Check spam folder

2. **Token validation failing**
   - Check token format (32 characters)
   - Verify token hasn't expired
   - Check database connection

3. **Password reset not working**
   - Verify password requirements
   - Check bcrypt configuration
   - Ensure database update is working

### Debug Mode

Enable debug logging by setting:
```env
DEBUG_AUTH=true
```

This will log detailed information about the password reset process.

## Future Enhancements

### Planned Features

1. **Email Templates**
   - Professional HTML email templates
   - Branded email design
   - Multiple language support

2. **Advanced Security**
   - Two-factor authentication
   - Security questions
   - Account lockout after failed attempts

3. **Analytics**
   - Password reset analytics
   - User behavior tracking
   - Security monitoring

4. **Mobile App Support**
   - Deep linking for mobile apps
   - Push notifications
   - Mobile-optimized flows

## Support

For issues or questions about the forgot password system:

1. Check the console logs for error messages
2. Verify environment variables are set correctly
3. Test with the provided test credentials
4. Review the API responses for detailed error information

The forgot password system is designed to be secure, user-friendly, and production-ready with proper email service integration.
