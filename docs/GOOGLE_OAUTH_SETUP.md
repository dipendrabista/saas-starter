# Google OAuth Setup Guide

This guide will help you set up Google OAuth authentication for your SaaS application.

## Prerequisites

- Google Cloud Console account
- Your application running locally or deployed

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter project name (e.g., "My SaaS App")
4. Click "Create"

## Step 2: Enable Google+ API

1. In your project, go to "APIs & Services" → "Library"
2. Search for "Google+ API" or "Google Identity"
3. Click on "Google+ API" and enable it
4. Also enable "Google OAuth2 API" if available

## Step 3: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth 2.0 Client IDs"
3. Choose "Web application" as application type
4. Enter a name (e.g., "SaaS App OAuth")
5. Add authorized redirect URIs:
   - For development: `http://localhost:3000`, `http://localhost:3001`, `http://localhost:3002`
   - For production: `https://yourdomain.com`
   - **Important**: Add all ports you might use during development
6. Click "Create"
7. Copy the **Client ID** and **Client Secret**

## Step 4: Configure Environment Variables

Create a `.env.local` file in your project root:

```env
# Google OAuth Configuration
NEXT_PUBLIC_GOOGLE_CLIENT_ID="your-google-client-id-here"
GOOGLE_CLIENT_SECRET="your-google-client-secret-here"
NEXT_PUBLIC_GOOGLE_REDIRECT_URI="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Important Notes:**

- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is public and safe to expose
- `GOOGLE_CLIENT_SECRET` is private and must be kept secret
- Update `NEXT_PUBLIC_GOOGLE_REDIRECT_URI` for production

## Step 5: Test the Integration

1. Start your development server:

   ```bash
   npm run dev
   ```

2. Go to your login page: `http://localhost:3000/auth/login`

3. Click "Continue with Google" button

4. You should see Google's OAuth consent screen

5. After authorization, you'll be redirected back to your app

## Production Setup

### 1. Update Redirect URIs

In Google Cloud Console:

1. Go to "APIs & Services" → "Credentials"
2. Edit your OAuth 2.0 client
3. Add your production domain to authorized redirect URIs:
   - `https://yourdomain.com`
   - `https://yourdomain.com/auth/callback`

### 2. Update Environment Variables

For production, update your environment variables:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID="your-production-client-id"
GOOGLE_CLIENT_SECRET="your-production-client-secret"
NEXT_PUBLIC_GOOGLE_REDIRECT_URI="https://yourdomain.com"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
```

### 3. OAuth Consent Screen

1. Go to "APIs & Services" → "OAuth consent screen"
2. Choose "External" for public apps or "Internal" for G Suite
3. Fill in required information:
   - App name
   - User support email
   - Developer contact information
4. Add scopes:
   - `email`
   - `profile`
   - `openid`
5. Add test users (for development)
6. Submit for verification (for production)

## Security Best Practices

### 1. Environment Variables

- Never commit `.env.local` to version control
- Use different credentials for development and production
- Rotate credentials regularly

### 2. Redirect URIs

- Only add necessary redirect URIs
- Use HTTPS in production
- Avoid wildcard domains

### 3. Scopes

- Only request necessary scopes
- Use minimal permissions principle
- Document why each scope is needed

## Quick Fix for Redirect URI Mismatch

If you're getting "redirect_uri_mismatch" error:

1. **Check your current URL**: Look at your browser address bar
2. **Add to Google Console**: Go to Google Cloud Console → APIs & Services → Credentials
3. **Edit your OAuth 2.0 Client**: Click on your OAuth client
4. **Add Authorized Redirect URIs**:
   - `http://localhost:3000` (if using port 3000)
   - `http://localhost:3001` (if using port 3001)
   - `http://localhost:3002` (if using port 3002)
   - Add your production domain when ready
5. **Save changes** and try again

## Troubleshooting

### Common Issues

1. **"Invalid redirect URI" or "redirect_uri_mismatch"**
   - Check that redirect URI in Google Console matches your current URL
   - Add all development ports: `http://localhost:3000`, `http://localhost:3001`, `http://localhost:3002`
   - Ensure protocol (http/https) matches
   - Check that `NEXT_PUBLIC_APP_URL` matches your current development URL
   - For production, ensure domain matches exactly

2. **"Client ID not found"**
   - Verify `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set correctly
   - Check for typos in environment variable name

3. **"Access blocked"**
   - Check OAuth consent screen configuration
   - Ensure app is not in restricted mode
   - Add test users if needed

4. **"Invalid client secret"**
   - Verify `GOOGLE_CLIENT_SECRET` is correct
   - Ensure no extra spaces or characters

### Debug Mode

Enable debug logging by adding to your `.env.local`:

```env
NODE_ENV=development
DEBUG=oauth:*
```

## API Reference

### Google OAuth Flow

1. **Authorization**: User clicks "Continue with Google"
2. **Redirect**: User is redirected to Google's consent screen
3. **Callback**: Google redirects back with authorization code
4. **Token Exchange**: Backend exchanges code for access token
5. **User Info**: Backend fetches user information from Google
6. **Account Creation/Login**: User account is created or existing user is logged in

### Database Schema

The system automatically creates users with the following structure:

```typescript
interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'USER' | 'TENANT_ADMIN' | 'SUPER_ADMIN';
  isActive: boolean;
  emailVerified: Date;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}
```

## Support

If you encounter issues:

1. Check the browser console for errors
2. Verify environment variables are loaded
3. Test with a different Google account
4. Check Google Cloud Console for API quotas
5. Review the audit logs in your application

## Additional Resources

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Google Identity Platform](https://developers.google.com/identity)
- [OAuth 2.0 Security Best Practices](https://tools.ietf.org/html/draft-ietf-oauth-security-topics)
