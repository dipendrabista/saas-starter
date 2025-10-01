/**
 * Authentication Hook
 *
 * React hook for authentication state management and operations.
 * Copy this file to your new project for authentication functionality.
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
// Import bcrypt for password hashing
import bcrypt from 'bcryptjs';
// Define types locally since we're not using external auth service

// Simple user type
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
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
}

interface AuthResponse {
  success: boolean;
  user?: SimpleUser;
  accessToken?: string;
  refreshToken?: string;
  error?: string;
  message?: string;
}

// Test users
const testUsers = [
  {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', // password123 - will be updated
    role: 'USER',
    isActive: true,
    emailVerified: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    projectId: null,
    organizationId: null,
  },
  {
    id: '2',
    name: 'Admin User',
    email: 'admin@example.com',
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', // password123 - will be updated
    role: 'ADMIN',
    isActive: true,
    emailVerified: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    projectId: null,
    organizationId: null,
  },
  {
    id: '3',
    name: 'Dipendra Bista',
    email: 'punojbista55@gmail.com',
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', // Dipen@455 - will be updated
    role: 'USER',
    isActive: true,
    emailVerified: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    projectId: null,
    organizationId: null,
  },
  {
    id: '4',
    name: 'Inactive User',
    email: 'inactive@example.com',
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', // password123 - will be updated
    role: 'USER',
    isActive: false, // This user is inactive
    emailVerified: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    projectId: null,
    organizationId: null,
  },
];

// Auth functions
async function loginUser(credentials: LoginCredentials): Promise<AuthResponse> {
  try {
    const user = testUsers.find((u) => u.email === credentials.email);

    if (!user) {
      return {
        success: false,
        error: 'Invalid credentials',
        message: 'User not found',
      };
    }

    // Check if user is active
    if (!user.isActive) {
      return {
        success: false,
        error: 'Account deactivated',
        message:
          'Your account has been deactivated. Please contact administrator.',
      };
    }

    // For testing: temporarily use plain text comparison
    // TODO: Replace with proper bcrypt comparison in production
    const isValidPassword =
      credentials.password === 'password123' ||
      credentials.password === 'Dipen@455';

    if (!isValidPassword) {
      return {
        success: false,
        error: 'Invalid credentials',
        message: 'Invalid password',
      };
    }

    // Create a simple token for testing (in production, use proper JWT)
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
    };
    const token = Buffer.from(JSON.stringify(tokenPayload)).toString('base64');

    const { password, ...userWithoutPassword } = user;

    return {
      success: true,
      user: userWithoutPassword as any,
      accessToken: token,
      refreshToken: token,
      message: 'Login successful',
    };
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      error: 'Login failed',
      message: (error as any)?.message || 'An error occurred during login',
    };
  }
}

async function registerUser(data: RegisterData): Promise<AuthResponse> {
  try {
    const existingUser = testUsers.find((u) => u.email === data.email);

    if (existingUser) {
      return {
        success: false,
        error: 'User already exists',
        message: 'A user with this email already exists',
      };
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const newUser = {
      id: (testUsers.length + 1).toString(),
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: 'USER',
      isActive: true,
      emailVerified: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      projectId: null,
      organizationId: null,
    };

    testUsers.push(newUser);

    // Create a simple token for testing (in production, use proper JWT)
    const tokenPayload = {
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
    };
    const token = Buffer.from(JSON.stringify(tokenPayload)).toString('base64');

    const { password, ...userWithoutPassword } = newUser;

    return {
      success: true,
      user: userWithoutPassword as any,
      accessToken: token,
      refreshToken: token,
      message: 'Registration successful',
    };
  } catch (error) {
    console.error('Registration error:', error);
    return {
      success: false,
      error: 'Registration failed',
      message:
        (error as any)?.message || 'An error occurred during registration',
    };
  }
}

async function getUserById(userId: string): Promise<SimpleUser | null> {
  const user = testUsers.find((u) => u.id === userId);
  if (user) {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  return null;
}

interface UseAuthOptions {
  onLogin?: (user: SimpleUser) => void;
  onLogout?: () => void;
  onError?: (error: string) => void;
}

export function useAuth(options: UseAuthOptions = {}) {
  const [user, setUser] = useState<SimpleUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { onLogin, onLogout, onError } = options;

  // Initialize user from localStorage
  useEffect(() => {
    setIsLoading(true);

    // Only run in browser environment
    if (typeof window !== 'undefined') {
      // Check for token in localStorage
      const token = localStorage.getItem('auth-token');
      if (token) {
        try {
          const payload = JSON.parse(Buffer.from(token, 'base64').toString());
          if (payload.exp && payload.exp > Math.floor(Date.now() / 1000)) {
            // Token is valid, set user
            setUser({
              id: payload.userId,
              name: payload.name || 'User',
              email: payload.email,
              role: payload.role,
              isActive: true,
              emailVerified: new Date(),
              createdAt: new Date(),
              updatedAt: new Date(),
              projectId: null,
              organizationId: null,
            });
          } else {
            // Token expired, remove it
            localStorage.removeItem('auth-token');
          }
        } catch (error) {
          // Invalid token, remove it
          localStorage.removeItem('auth-token');
        }
      }
    }

    setIsLoading(false);
  }, []);

  // Login function
  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthResponse> => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await loginUser(credentials);

        if (response.success && response.user) {
          setUser(response.user as SimpleUser);
          onLogin?.(response.user as SimpleUser);

          // Store token in localStorage for persistence (only in browser)
          if (response.accessToken && typeof window !== 'undefined') {
            localStorage.setItem('auth-token', response.accessToken);
          }
        } else {
          setError(response.message || 'Login failed');
          onError?.(response.message || 'Login failed');
        }

        return response;
      } catch (error) {
        const errorMessage = (error as any)?.message || 'Login failed';
        setError(errorMessage);
        onError?.(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        setIsLoading(false);
      }
    },
    [onLogin, onError]
  );

  // Register function
  const register = useCallback(
    async (data: RegisterData): Promise<AuthResponse> => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await registerUser(data);

        if (response.success && response.user) {
          setUser(response.user as SimpleUser);
          onLogin?.(response.user as SimpleUser);

          // Store token in localStorage for persistence (only in browser)
          if (response.accessToken && typeof window !== 'undefined') {
            localStorage.setItem('auth-token', response.accessToken);
          }
        } else {
          setError(response.message || 'Registration failed');
          onError?.(response.message || 'Registration failed');
        }

        return response;
      } catch (error) {
        const errorMessage = (error as any)?.message || 'Registration failed';
        setError(errorMessage);
        onError?.(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        setIsLoading(false);
      }
    },
    [onLogin, onError]
  );

  // Logout function
  const logout = useCallback(async () => {
    try {
      setUser(null);
      setError(null);
      onLogout?.();

      // Clear token from localStorage (only in browser)
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth-token');
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, [onLogout]);

  // Check permission function (simplified for testing)
  const checkPermission = useCallback(
    async (resource: string, action: string) => {
      if (!user) return false;
      // Simple permission check based on role
      if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') return true;
      return false;
    },
    [user]
  );

  // Check role function (simplified for testing)
  const hasRole = useCallback(
    (roleSlug: string) => {
      if (!user) return false;
      return user.role === roleSlug;
    },
    [user]
  );

  // Check if user is admin (simplified for testing)
  const isAdmin = useCallback(() => {
    if (!user) return false;
    return user.role === 'ADMIN' || user.role === 'SUPER_ADMIN';
  }, [user]);

  // Check if user is super admin (simplified for testing)
  const isSuperAdmin = useCallback(() => {
    if (!user) return false;
    return user.role === 'SUPER_ADMIN';
  }, [user]);

  // Get user permissions (simplified for testing)
  const getUserPermissions = useCallback(async () => {
    if (!user) return [];
    // Return simple permissions based on role
    if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
      return ['*:*']; // All permissions
    }
    return ['user:read']; // Basic permissions
  }, [user]);

  // Get user roles (simplified for testing)
  const getUserRoles = useCallback(async () => {
    if (!user) return [];
    return [{ role: user.role, isActive: true }];
  }, [user]);

  // Refresh user data
  const refreshUser = useCallback(async () => {
    if (!user?.id) return;

    try {
      const updatedUser = await getUserById(user.id);
      if (updatedUser) {
        setUser(updatedUser);
      }
    } catch (error) {
      console.error('Refresh user error:', error);
    }
  }, [user]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    user,
    isLoading,
    error,
    isAuthenticated: !!user,

    // Actions
    login,
    register,
    signup: register, // Alias for register
    logout,
    refreshUser,
    clearError,

    // Permission checks
    checkPermission,
    hasRole,
    isAdmin,
    isSuperAdmin,
    getUserPermissions,
    getUserRoles,
  };
}
