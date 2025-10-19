/**
 * Authentication Service
 *
 * Handles user authentication, login, logout, and session management
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { jwtService, AuthUser } from './jwt.service';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: AuthUser;
  accessToken?: string;
  refreshToken?: string;
  message?: string;
  error?: string;
  redirectTo?: string;
  tenantSubdomain?: string | null;
  requiresVerification?: boolean;
  email?: string;
}

export interface RefreshTokenResponse {
  success: boolean;
  accessToken?: string;
  error?: string;
}

class AuthService {
  private readonly saltRounds = 12;

  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existingUser) {
        return {
          success: false,
          error: 'User with this email already exists',
        };
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, this.saltRounds);

      // Create a tenant for the new user (like Google OAuth flow)
      const emailPrefix = data.email ? data.email.split('@')[0] : 'user';
      const tenantSlug = (emailPrefix || 'user')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-');

      // Generate custom domain based on user's email domain
      const emailDomain = data.email ? data.email.split('@')[1] : 'example.com';
      const customDomain = `${tenantSlug}.${emailDomain}`;

      const tenant = await prisma.tenant.create({
        data: {
          name: `${data.name || 'User'}'s Tenant`,
          slug: tenantSlug,
          subdomain: tenantSlug, // Set subdomain for tenant redirection
          domain: customDomain, // Custom domain like client.govstream.ai
          isActive: true,
          subscription: 'FREE',
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days trial
        },
      });

      // Always assign TENANT_ADMIN role for new users (like Google OAuth)
      const userRole = 'tenant_admin';

      // Create user with tenant (email not verified initially)
      const user = await prisma.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          name: data.name,
          role: userRole, // Always TENANT_ADMIN for new users
          isActive: true,
          emailVerified: null, // Will be verified via email
          tenantId: tenant.id, // Assign tenant to user
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          tenantId: true,
          isActive: true,
          emailVerified: true,
        },
      });

      // Send email verification
      try {
        const { generateVerificationToken, createVerificationLink } =
          await import('@/lib/email-verification/utils');
        const { EmailService } = await import(
          '@/lib/email-verification/email-service'
        );

        const token = generateVerificationToken();
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        // Store verification token in database
        await prisma.verificationToken.create({
          data: {
            identifier: data.email,
            token: token,
            expires: expiresAt,
          },
        });

        // Create verification link
        const baseUrl =
          process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const verificationUrl = createVerificationLink(token, baseUrl);

        // Send verification email
        const emailService = new EmailService();
        await emailService.sendVerificationEmail({
          to: data.email,
          name: data.name || 'User',
          verificationUrl,
          expiresAt,
          baseUrl,
        });

        logger.info('Email verification sent to:', data.email);
      } catch (emailError) {
        logger.error('Failed to send verification email:', emailError);
        // Don't fail registration if email sending fails
      }

      // Generate tokens
      const accessToken = jwtService.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId || undefined,
      });

      const refreshToken = jwtService.generateRefreshToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId || undefined,
      });

      return {
        success: true,
        user,
        accessToken,
        refreshToken,
        message: 'User registered successfully',
      };
    } catch (error: unknown) {
      logger.error('Registration error:', error as Error);
      return {
        success: false,
        error: 'Registration failed',
      };
    }
  }

  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Find user by email with tenant
      const user = await prisma.user.findUnique({
        where: { email: credentials.email },
        select: {
          id: true,
          email: true,
          name: true,
          password: true,
          role: true,
          tenantId: true,
          isActive: true,
          emailVerified: true,
          tenant: {
            select: {
              id: true,
              name: true,
              isActive: true,
            },
          },
        },
      });

      if (!user) {
        return {
          success: false,
          error: 'Invalid email or password',
        };
      }

      if (!user.isActive) {
        return {
          success: false,
          error: 'Account is deactivated',
        };
      }

      // Check if tenant is active
      if (user.tenant && !user.tenant.isActive) {
        return {
          success: false,
          error:
            'Your organization account has been deactivated. Please contact your administrator.',
        };
      }

      // Check if email is verified (for form-based signup users)
      if (!user.emailVerified) {
        return {
          success: false,
          error:
            'Please verify your email address before logging in. Check your inbox for a verification link.',
          requiresVerification: true,
          email: user.email,
        };
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(
        credentials.password,
        user.password || ''
      );
      if (!isPasswordValid) {
        return {
          success: false,
          error: 'Invalid email or password',
        };
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      // Generate tokens
      const accessToken = jwtService.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId || undefined,
      });

      const refreshToken = jwtService.generateRefreshToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId || undefined,
      });

      // Remove password from response
      const { password, ...userWithoutPassword } = user;

      return {
        success: true,
        user: userWithoutPassword,
        accessToken,
        refreshToken,
        message: 'Login successful',
      };
    } catch (error: unknown) {
      logger.error('Login error:', error as Error);
      return {
        success: false,
        error: 'Login failed',
      };
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    try {
      const payload = jwtService.verifyToken(refreshToken);

      // Verify user still exists and is active
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: {
          id: true,
          email: true,
          role: true,
          tenantId: true,
          isActive: true,
        },
      });

      if (!user || !user.isActive) {
        return {
          success: false,
          error: 'Invalid refresh token',
        };
      }

      // Generate new access token
      const accessToken = jwtService.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId || undefined,
      });

      return {
        success: true,
        accessToken,
      };
    } catch (error: unknown) {
      logger.error('Token refresh error:', error as Error);
      return {
        success: false,
        error: 'Invalid refresh token',
      };
    }
  }

  /**
   * Logout user (invalidate refresh token)
   */
  async logout(
    refreshToken: string
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      // In a real implementation, you would store refresh tokens in database
      // and invalidate them here. For now, we'll just return success.

      return {
        success: true,
        message: 'Logout successful',
      };
    } catch (error: unknown) {
      logger.error('Logout error:', error as Error);
      return {
        success: false,
        error: 'Logout failed',
      };
    }
  }

  /**
   * Change user password
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { password: true },
      });

      if (!user) {
        return {
          success: false,
          error: 'User not found',
        };
      }

      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(
        currentPassword,
        user.password || ''
      );
      if (!isCurrentPasswordValid) {
        return {
          success: false,
          error: 'Current password is incorrect',
        };
      }

      // Hash new password
      const hashedNewPassword = await bcrypt.hash(newPassword, this.saltRounds);

      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: { password: hashedNewPassword },
      });

      return {
        success: true,
        message: 'Password changed successfully',
      };
    } catch (error: unknown) {
      logger.error('Password change error:', error as Error);
      return {
        success: false,
        error: 'Password change failed',
      };
    }
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId: string): Promise<AuthUser | null> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          tenant: {
            select: {
              id: true,
              name: true,
              slug: true,
              subdomain: true,
              domain: true,
              isActive: true,
            },
          },
        },
      });

      return user;
    } catch (error: unknown) {
      logger.error('Get user profile error:', error as Error);
      return null;
    }
  }

  /**
   * Update user profile
   */
  async updateUserProfile(
    userId: string,
    data: { name?: string; email?: string }
  ): Promise<{ success: boolean; user?: AuthUser; error?: string }> {
    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          tenantId: true,
          isActive: true,
          emailVerified: true,
        },
      });

      return {
        success: true,
        user,
      };
    } catch (error: unknown) {
      logger.error('Update user profile error:', error as Error);
      return {
        success: false,
        error: 'Profile update failed',
      };
    }
  }
}

export const authService = new AuthService();
export default authService;
