/**
 * Simple Auth Service for Testing
 *
 * A simplified version of the auth service for testing purposes.
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { LoginCredentials, RegisterData } from './types';
import { logger } from '@/lib/logger';

// Simple user type for testing
interface SimpleUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: string;
  isActive: boolean;
  emailVerified: Date | null;
  createdAt: Date;
  updatedAt: Date;
  projectId: string | null;
  organizationId: string | null;
}

// Simple AuthUser type that includes role for compatibility
interface SimpleAuthUser extends Omit<SimpleUser, 'password'> {
  role: string;
}

// Simple auth response type
interface SimpleAuthResponse {
  success: boolean;
  user?: SimpleAuthUser;
  accessToken?: string;
  refreshToken?: string;
  error?: string;
  message?: string;
}

// Simple in-memory user store for testing
const testUsers: SimpleUser[] = [
  {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', // password123
    role: 'member',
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
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', // password123
    role: 'tenant_admin',
    isActive: true,
    emailVerified: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    projectId: null,
    organizationId: null,
  },
];

export class SimpleAuthService {
  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<SimpleAuthResponse> {
    try {
      // Find user by email
      const user = testUsers.find((u) => u.email === credentials.email);

      if (!user) {
        return {
          success: false,
          error: 'Invalid credentials',
          message: 'User not found',
        };
      }

      // Check password
      const isValidPassword = await bcrypt.compare(
        credentials.password,
        user.password
      );

      if (!isValidPassword) {
        return {
          success: false,
          error: 'Invalid credentials',
          message: 'Invalid password',
        };
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: user.id,
          email: user.email,
          role: user.role,
        },
        process.env.AUTH_SECRET || 'fallback-secret',
        { expiresIn: '7d' }
      );

      // Return user without password
      const { password, ...userWithoutPassword } = user;

      return {
        success: true,
        user: userWithoutPassword,
        accessToken: token,
        refreshToken: token, // Simplified for testing
        message: 'Login successful',
      };
    } catch (error) {
      logger.error('Login error:', error as Error);
      return {
        success: false,
        error: 'Login failed',
        message: 'An error occurred during login',
      };
    }
  }

  /**
   * Register user
   */
  async register(data: RegisterData): Promise<SimpleAuthResponse> {
    try {
      // Check if user already exists
      const existingUser = testUsers.find((u) => u.email === data.email);

      if (existingUser) {
        return {
          success: false,
          error: 'User already exists',
          message: 'A user with this email already exists',
        };
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, 12);

      // Create new user
      const newUser: SimpleUser = {
        id: (testUsers.length + 1).toString(),
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: 'member',
        isActive: true,
        emailVerified: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        projectId: null,
        organizationId: null,
      };

      // Add to test users
      testUsers.push(newUser);

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: newUser.id,
          email: newUser.email,
          role: newUser.role,
        },
        process.env.AUTH_SECRET || 'fallback-secret',
        { expiresIn: '7d' }
      );

      // Return user without password
      const { password, ...userWithoutPassword } = newUser;

      return {
        success: true,
        user: userWithoutPassword,
        accessToken: token,
        refreshToken: token, // Simplified for testing
        message: 'Registration successful',
      };
    } catch (error) {
      logger.error('Registration error:', error as Error);
      return {
        success: false,
        error: 'Registration failed',
        message: 'An error occurred during registration',
      };
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<SimpleAuthUser | null> {
    const user = testUsers.find((u) => u.id === userId);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  }
}

// Export singleton instance
export const simpleAuthService = new SimpleAuthService();

// Export methods directly for easier use
export const login = simpleAuthService.login.bind(simpleAuthService);
export const register = simpleAuthService.register.bind(simpleAuthService);
export const getUserById =
  simpleAuthService.getUserById.bind(simpleAuthService);
