/**
 * Test Auth Service
 * Simple working auth service for testing
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Simple user type
export interface TestUser {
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

// Simple auth response
export interface TestAuthResponse {
  success: boolean;
  user?: TestUser;
  accessToken?: string;
  refreshToken?: string;
  error?: string;
  message?: string;
}

// Login credentials
export interface TestLoginCredentials {
  email: string;
  password: string;
}

// Register data
export interface TestRegisterData {
  name: string;
  email: string;
  password: string;
}

// Test users
const testUsers = [
  {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', // password123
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
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8.8.8.8', // password123
    role: 'ADMIN',
    isActive: true,
    emailVerified: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    projectId: null,
    organizationId: null,
  }
];

// Login function
export async function login(credentials: TestLoginCredentials): Promise<TestAuthResponse> {
  try {
    const user = testUsers.find(u => u.email === credentials.email);
    
    if (!user) {
      return {
        success: false,
        error: 'Invalid credentials',
        message: 'User not found',
      };
    }

    const isValidPassword = await bcrypt.compare(credentials.password, user.password);
    
    if (!isValidPassword) {
      return {
        success: false,
        error: 'Invalid credentials',
        message: 'Invalid password',
      };
    }

    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email,
        role: user.role 
      },
      process.env.AUTH_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    const { password, ...userWithoutPassword } = user;

    return {
      success: true,
      user: userWithoutPassword,
      accessToken: token,
      refreshToken: token,
      message: 'Login successful',
    };
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      error: 'Login failed',
      message: 'An error occurred during login',
    };
  }
}

// Register function
export async function register(data: TestRegisterData): Promise<TestAuthResponse> {
  try {
    const existingUser = testUsers.find(u => u.email === data.email);
    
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

    const token = jwt.sign(
      { 
        userId: newUser.id, 
        email: newUser.email,
        role: newUser.role 
      },
      process.env.AUTH_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    const { password, ...userWithoutPassword } = newUser;

    return {
      success: true,
      user: userWithoutPassword,
      accessToken: token,
      refreshToken: token,
      message: 'Registration successful',
    };
  } catch (error) {
    console.error('Registration error:', error);
    return {
      success: false,
      error: 'Registration failed',
      message: 'An error occurred during registration',
    };
  }
}

// Get user by ID
export async function getUserById(userId: string): Promise<TestUser | null> {
  const user = testUsers.find(u => u.id === userId);
  if (user) {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  return null;
}
