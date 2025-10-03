/**
 * Authentication Hook
 *
 * React hook for authentication state and operations.
 * Provides login, logout, registration, and user management functions.
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

// Simple user type for client-side use
interface SimpleUser {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  emailVerified: Date | null;
  createdAt: Date;
  updatedAt: Date;
  projectId: string | null;
  organizationId: string | null;
  tenantId: string;
  tenant?: {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
  };
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  role?: string;
}

interface AuthResponse {
  success: boolean;
  user?: SimpleUser;
  accessToken?: string;
  refreshToken?: string;
  error?: string;
  message?: string;
}

// Auth functions
async function loginUser(credentials: LoginCredentials): Promise<AuthResponse> {
  try {
    // Call the authentication API
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Login failed',
      };
    }

    return {
      success: true,
      user: data.user,
      accessToken: data.accessToken,
      message: data.message || 'Login successful',
    };
  } catch (error) {
    return {
      success: false,
      error: (error as any)?.message || 'Login failed',
    };
  }
}

async function registerUser(
  credentials: RegisterCredentials
): Promise<AuthResponse> {
  try {
    // Call the registration API
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Registration failed',
      };
    }

    return {
      success: true,
      user: data.user,
      accessToken: data.accessToken,
      message: data.message || 'Registration successful',
    };
  } catch (error) {
    return {
      success: false,
      error: (error as any)?.message || 'Registration failed',
    };
  }
}

async function getUserById(userId: string): Promise<SimpleUser | null> {
  try {
    const token =
      typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;

    if (!token) {
      return null;
    }

    const response = await fetch(`/api/auth/user/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.user;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

// Hook interface
interface UseAuthReturn {
  user: SimpleUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  register: (credentials: RegisterCredentials) => Promise<AuthResponse>;
  signup: (credentials: RegisterCredentials) => Promise<AuthResponse>; // Alias for register
  logout: () => void;
  refreshUser: () => Promise<void>;
  clearError: () => void;
  setUser: (user: SimpleUser | null) => void;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<SimpleUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Check if user is authenticated
  const isAuthenticated = !!user;

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Login function
  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthResponse> => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await loginUser(credentials);

        if (response.success && response.user && response.accessToken) {
          // Store token in localStorage
          if (typeof window !== 'undefined') {
            localStorage.setItem('auth_token', response.accessToken);
          }

          // Set user state
          setUser(response.user);

          return response;
        } else {
          setError(response.error || 'Login failed');
          return response;
        }
      } catch (err) {
        const errorMessage = (err as any)?.message || 'Login failed';
        setError(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Register function
  const register = useCallback(
    async (credentials: RegisterCredentials): Promise<AuthResponse> => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await registerUser(credentials);

        if (response.success && response.user && response.accessToken) {
          // Store token in localStorage
          if (typeof window !== 'undefined') {
            localStorage.setItem('auth_token', response.accessToken);
          }

          // Set user state
          setUser(response.user);

          return response;
        } else {
          setError(response.error || 'Registration failed');
          return response;
        }
      } catch (err) {
        const errorMessage = (err as any)?.message || 'Registration failed';
        setError(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Alias for register
  const signup = register;

  // Logout function
  const logout = useCallback(() => {
    // Clear token from localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }

    // Clear user state
    setUser(null);
    setError(null);

    // Redirect to login page
    router.push('/auth/login');
  }, [router]);

  // Refresh user data
  const refreshUser = useCallback(async () => {
    try {
      const token =
        typeof window !== 'undefined'
          ? localStorage.getItem('auth_token')
          : null;

      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      // Decode token to get user ID
      try {
        const payload = JSON.parse(Buffer.from(token, 'base64').toString());
        const userData = await getUserById(payload.userId);

        if (userData) {
          setUser(userData);
        } else {
          // Token is invalid, clear it
          if (typeof window !== 'undefined') {
            localStorage.removeItem('auth_token');
          }
          setUser(null);
        }
      } catch (tokenError) {
        // Token is invalid, clear it
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth_token');
        }
        setUser(null);
      }
    } catch (err) {
      console.error('Error refreshing user:', err);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initialize auth state on mount
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    signup,
    logout,
    refreshUser,
    clearError,
    setUser,
  };
}
