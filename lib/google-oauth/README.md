# Google OAuth Library

A reusable, extensible, and portable Google OAuth authentication library for React applications.

## Features

- 🔐 **Complete OAuth Flow** - Handles the entire Google OAuth 2.0 authentication flow
- 🎯 **TypeScript Support** - Full TypeScript support with comprehensive type definitions
- ⚛️ **React Integration** - Custom hooks and components for easy React integration
- 🔧 **Configurable** - Flexible configuration options for different environments
- 🚀 **Portable** - Can be easily moved to other projects
- 🛡️ **Secure** - Built-in security best practices
- 📱 **Responsive** - Mobile-friendly components
- 🎨 **Customizable** - Stylable components with multiple variants

## Installation

### Option 1: Copy the Library

Copy the entire `lib/google-oauth` folder to your project.

### Option 2: Install as Package (Future)

```bash
npm install @your-org/google-oauth
```

## Quick Start

### 1. Environment Setup

Create a `.env.local` file in your project root:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
NEXT_PUBLIC_GOOGLE_REDIRECT_URI="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 2. Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized JavaScript origins: `http://localhost:3000`
6. Add authorized redirect URIs: `http://localhost:3000`

### 3. Basic Usage

#### Using the Hook

```tsx
import { useGoogleOAuth } from '@/lib/google-oauth';

function LoginPage() {
  const { login, isLoading, error, user, isAuthenticated } = useGoogleOAuth({
    config: {
      clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
      scope: ['email', 'profile'],
      uxMode: 'popup',
    },
    onSuccess: (response) => {
      console.log('Login successful:', response);
      // Handle successful login
    },
    onError: (error) => {
      console.error('Login failed:', error);
      // Handle login error
    },
  });

  return (
    <div>
      {isAuthenticated ? (
        <div>
          <h2>Welcome, {user?.name}!</h2>
          <p>Email: {user?.email}</p>
        </div>
      ) : (
        <button onClick={login} disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign in with Google'}
        </button>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
```

#### Using the Component

```tsx
import { GoogleOAuthButton } from '@/lib/google-oauth';

function LoginPage() {
  return (
    <GoogleOAuthButton
      config={{
        clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
        scope: ['email', 'profile'],
        uxMode: 'popup',
      }}
      onSuccess={(response) => {
        console.log('Login successful:', response);
        // Redirect to dashboard
        window.location.href = '/dashboard';
      }}
      onError={(error) => {
        console.error('Login failed:', error);
        // Show error message
      }}
    />
  );
}
```

#### Using the Provider

```tsx
import {
  GoogleOAuthProvider,
  GoogleOAuthButton,
  GoogleOAuthStatus,
} from '@/lib/google-oauth';

function App() {
  return (
    <GoogleOAuthProvider
      config={{
        clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
        scope: ['email', 'profile'],
        uxMode: 'popup',
      }}
    >
      <div>
        <GoogleOAuthStatus />
        <GoogleOAuthButton />
      </div>
    </GoogleOAuthProvider>
  );
}
```

## API Reference

### Types

#### GoogleOAuthConfig

```typescript
interface GoogleOAuthConfig {
  clientId: string;
  clientSecret?: string;
  redirectUri?: string;
  scope?: string[];
  uxMode?: 'popup' | 'redirect';
}
```

#### GoogleOAuthResponse

```typescript
interface GoogleOAuthResponse {
  success: boolean;
  user?: GoogleUserInfo;
  accessToken?: string;
  refreshToken?: string;
  error?: string;
  message?: string;
}
```

### Hooks

#### useGoogleOAuth

Main hook for Google OAuth functionality.

```typescript
const {
  // State
  isLoading,
  error,
  user,
  isAuthenticated,

  // Methods
  login,
  logout,
  clearError,

  // Configuration
  config,
  configValidation,
  isConfigured,
  isGoogleAPILoaded,
} = useGoogleOAuth(options);
```

#### useGoogleOAuthSimple

Simplified hook for basic usage.

```typescript
const googleOAuth = useGoogleOAuthSimple(clientId, options);
```

#### useGoogleOAuthFromEnv

Hook that automatically uses environment variables.

```typescript
const googleOAuth = useGoogleOAuthFromEnv(options);
```

### Components

#### GoogleOAuthButton

Main button component for Google OAuth.

```tsx
<GoogleOAuthButton
  config={config}
  onSuccess={onSuccess}
  onError={onError}
  className="custom-class"
  variant="outline"
  size="lg"
  disabled={false}
/>
```

#### GoogleOAuthProvider

Context provider for global state management.

```tsx
<GoogleOAuthProvider config={config}>
  <YourApp />
</GoogleOAuthProvider>
```

#### GoogleOAuthGuard

Component that conditionally renders children based on auth state.

```tsx
<GoogleOAuthGuard requireAuth={true} fallback={<LoginPage />}>
  <ProtectedContent />
</GoogleOAuthGuard>
```

#### GoogleOAuthStatus

Component that displays current authentication status.

```tsx
<GoogleOAuthStatus />
```

### API Handler

#### createGoogleOAuthHandler

Creates an API route handler for Google OAuth.

```typescript
import { createGoogleOAuthHandler } from '@/lib/google-oauth';

const handler = createGoogleOAuthHandler(userService);

export async function POST(request: NextRequest) {
  return handler(request);
}
```

## Advanced Usage

### Custom Styling

```tsx
import { GoogleOAuthButton } from '@/lib/google-oauth';

<GoogleOAuthButton
  config={config}
  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg"
  variant="ghost"
  size="lg"
/>;
```

### Custom User Service

```typescript
import { createGoogleOAuthHandler, UserService } from '@/lib/google-oauth';

const userService: UserService = {
  findUserByEmail: async (email) => {
    // Your user lookup logic
    return await prisma.user.findUnique({ where: { email } });
  },
  createUser: async (userData) => {
    // Your user creation logic
    return await prisma.user.create({ data: userData });
  },
  updateUser: async (id, userData) => {
    // Your user update logic
    return await prisma.user.update({ where: { id }, data: userData });
  },
};

const handler = createGoogleOAuthHandler(userService);
```

### Environment-Specific Configuration

```typescript
import { GoogleOAuthConfigHelpers } from '@/lib/google-oauth';

// Development
const devConfig = GoogleOAuthConfigHelpers.forDevelopment(
  'your-dev-client-id',
  'http://localhost:3000'
);

// Production
const prodConfig = GoogleOAuthConfigHelpers.forProduction(
  'your-prod-client-id',
  'https://yourdomain.com'
);

// Custom scopes
const customConfig = GoogleOAuthConfigHelpers.withScopes(
  'your-client-id',
  ['email', 'profile', 'openid'],
  'https://yourdomain.com'
);
```

### Error Handling

```tsx
import { useGoogleOAuth } from '@/lib/google-oauth';

function LoginPage() {
  const { login, error, clearError } = useGoogleOAuth({
    config,
    onError: (error) => {
      // Custom error handling
      if (error.error === 'popup_closed_by_user') {
        // Handle popup closed
      } else if (error.error === 'access_denied') {
        // Handle access denied
      } else {
        // Handle other errors
        console.error('OAuth error:', error);
      }
    },
  });

  return (
    <div>
      <button onClick={login}>Sign in with Google</button>
      {error && (
        <div className="error">
          <p>{error}</p>
          <button onClick={clearError}>Dismiss</button>
        </div>
      )}
    </div>
  );
}
```

## Migration Guide

### From Existing Implementation

If you're migrating from an existing Google OAuth implementation:

1. **Replace your current hook/component** with the new library
2. **Update your configuration** to use the new format
3. **Update your API route** to use the new handler
4. **Test thoroughly** in development before deploying

### Example Migration

**Before:**

```tsx
// Old implementation
const { loginWithGoogle } = useGoogleAuth();
```

**After:**

```tsx
// New implementation
const { login } = useGoogleOAuth({
  config: {
    clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
    scope: ['email', 'profile'],
    uxMode: 'popup',
  },
});
```

## Troubleshooting

### Common Issues

1. **"redirect_uri_mismatch"**
   - Check Google Cloud Console settings
   - Ensure redirect URI matches exactly
   - Add both JavaScript origins and redirect URIs

2. **"Client ID not found"**
   - Verify environment variables are set
   - Check for typos in variable names
   - Restart development server after adding env vars

3. **"Google API not loaded"**
   - Check internet connection
   - Verify Google API script is loading
   - Check browser console for errors

4. **"Invalid scope"**
   - Use only valid Google OAuth scopes
   - Check scope format and spelling

### Debug Mode

Enable debug mode for detailed logging:

```tsx
const googleOAuth = useGoogleOAuth({
  config,
  enableDebug: true,
});
```

## Security Considerations

1. **Never expose client secret** in frontend code
2. **Use HTTPS in production**
3. **Validate tokens on backend**
4. **Implement proper session management**
5. **Use secure storage for tokens**

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:

1. Check the troubleshooting section
2. Search existing issues
3. Create a new issue with detailed information
4. Include error messages and steps to reproduce
