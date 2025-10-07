/**
 * Test Google OAuth with Demo Code
 * 
 * This script tests the Google OAuth flow using a demo code
 * to bypass the redirect_uri_mismatch error for testing purposes.
 */

async function testGoogleOAuthDemo() {
  try {
    console.log('Testing Google OAuth with demo code...');
    
    const response = await fetch('/api/auth/google', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code: 'demo-code', // Use demo code to bypass Google OAuth
        redirectUri: 'http://localhost:3000/api/auth/google/callback',
      }),
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Google OAuth Demo Success:', data);
      
      // Store tokens in localStorage
      localStorage.setItem('access_token', data.accessToken);
      localStorage.setItem('refresh_token', data.refreshToken);
      localStorage.setItem('user_data', JSON.stringify(data.user));
      localStorage.setItem('auth_timestamp', Date.now().toString());
      localStorage.setItem('auth_method', 'google');
      
      console.log('✅ Tokens stored in localStorage');
      console.log('✅ Redirecting to:', data.redirectTo);
      
      // Redirect to the specified URL
      if (data.redirectTo) {
        if (data.redirectTo.startsWith('http')) {
          window.location.href = data.redirectTo;
        } else {
          window.location.href = data.redirectTo;
        }
      }
    } else {
      console.error('❌ Google OAuth Demo Failed:', data);
    }
  } catch (error) {
    console.error('❌ Error testing Google OAuth:', error);
  }
}

// Run the test
testGoogleOAuthDemo();
