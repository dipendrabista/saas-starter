# Migration Guide

## How to Use the New Google OAuth Module in Your Current Project

### Step 1: Update Your Login Page

Replace your current login page implementation with the new module:

**Before (your current implementation):**

```tsx
// app/auth/login/page.tsx
const { loginWithGoogle } = useGoogleAuth();
```

**After (using the new module):**

```tsx
// app/auth/login/page.tsx
import { useGoogleOAuth } from '@/lib/google-oauth';

const { login, isLoading, error, user, isAuthenticated } = useGoogleOAuth({
  config: {
    clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
    scope: ['email', 'profile'],
    uxMode: 'popup',
  },
  onSuccess: (response) => {
    // Store token
    if (response.accessToken) {
      localStorage.setItem('auth_token', response.accessToken);
    }
    // Redirect to dashboard
    router.push('/dashboard');
  },
  onError: (error) => {
    console.error('Login failed:', error);
  },
});
```

### Step 2: Update Your API Route

Replace your current Google OAuth API route:

**Before:**

```tsx
// app/api/auth/google/route.ts
// Your current implementation
```

**After:**

```tsx
// app/api/auth/google/route.ts
import { createGoogleOAuthHandler } from '@/lib/google-oauth';

const handler = createGoogleOAuthHandler();

export async function POST(request: NextRequest) {
  return handler(request);
}
```

### Step 3: Update Your Hook Usage

Replace your current `useGoogleAuth` hook:

**Before:**

```tsx
import { useGoogleAuth } from '@/hooks/useGoogleAuth';

const { loginWithGoogle, isLoading, error } = useGoogleAuth();
```

**After:**

```tsx
import { useGoogleOAuth } from '@/lib/google-oauth';

const { login, isLoading, error, user, isAuthenticated } = useGoogleOAuth({
  config: {
    clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
    scope: ['email', 'profile'],
    uxMode: 'popup',
  },
});
```

### Step 4: Use the New Components

Replace your current Google sign-in button:

**Before:**

```tsx
<button onClick={handleGoogleLogin}>Continue with Google</button>
```

**After:**

```tsx
import { GoogleOAuthButton } from '@/lib/google-oauth';

<GoogleOAuthButton
  config={{
    clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
    scope: ['email', 'profile'],
    uxMode: 'popup',
  }}
  onSuccess={(response) => {
    // Handle success
    router.push('/dashboard');
  }}
  onError={(error) => {
    // Handle error
    console.error('Login failed:', error);
  }}
/>;
```

### Step 5: Environment Variables

Your current environment variables are already correct:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID="99921015601-la7h0sjamds6c9pm2nbbccei4lrcrk8l.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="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"
NEXT_PUBLIC_GOOGLE_REDIRECT_URI="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Step 6: Test the Migration

1. **Keep your current implementation** as backup
2. **Test the new module** in development
3. **Verify all functionality** works as expected
4. **Remove old code** once confirmed working

### Benefits of the New Module

1. **Reusable** - Can be used in any React/Next.js project
2. **Extensible** - Easy to add new features and customizations
3. **Portable** - Can be moved to other projects easily
4. **TypeScript** - Full type safety and IntelliSense support
5. **Configurable** - Flexible configuration options
6. **Well-documented** - Comprehensive documentation and examples
7. **Error handling** - Built-in error handling and debugging
8. **Security** - Follows OAuth 2.0 best practices

### Quick Test

To quickly test the new module, create a simple test page:

```tsx
// app/test-oauth/page.tsx
'use client';

import { GoogleOAuthButton } from '@/lib/google-oauth';

export default function TestOAuthPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Test Google OAuth</h1>
      <GoogleOAuthButton
        config={{
          clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
          scope: ['email', 'profile'],
          uxMode: 'popup',
        }}
        onSuccess={(response) => {
          console.log('Success:', response);
          alert('Login successful!');
        }}
        onError={(error) => {
          console.error('Error:', error);
          alert('Login failed: ' + error.error_description);
        }}
      />
    </div>
  );
}
```

Visit `/test-oauth` to test the new module without affecting your current implementation.
