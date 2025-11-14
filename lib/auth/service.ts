/**
 * Authentication Service
 *
 * Core authentication service with user management, project setup, and session handling.
 * Copy this file to your new project for authentication functionality.
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';
import { AUTH_CONFIG, PASSWORD_RULES, EMAIL_REGEX, SLUG_REGEX } from './config';
import { PROJECT_TEMPLATES, SYSTEM_ROLES, SYSTEM_PERMISSIONS } from './config';
import type {
  AuthUser,
  LoginCredentials,
  RegisterData,
  AuthResponse,
  ProjectConfig,
  UserCreateData,
  UserUpdateData,
  SessionData,
  ValidationResult,
  AuthError,
} from './types';

export class AuthService {
  /**
   * Register a new user with project setup
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      // Validate input
      const validation = this.validateRegistration(data);
      if (!validation.isValid) {
        return {
          success: false,
          error: 'Validation failed',
          message: validation.errors.map(e => e.message).join(', '),
        };
      }

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existingUser) {
        return {
          success: false,
          error: 'User already exists',
          message: 'A user with this email already exists',
        };
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, AUTH_CONFIG.bcrypt.rounds);

      // Create project if provided
      let project = null;
      if (data.projectSlug || data.projectName) {
        project = await this.createProject({
          name: data.projectName || 'My Project',
          slug: data.projectSlug || this.generateSlug(data.projectName || 'my-project'),
          description: 'Project created during registration',
        });
      }

      // Create user
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
          projectId: project?.id,
          isActive: true,
        },
        include: {
          project: true,
          organization: true,
          userRoles: {
            include: { role: true },
          },
          userPermissions: {
            include: { permission: true },
          },
        },
      });

      // Assign default role
      if (project) {
        await this.assignDefaultRole(user.id, project.id);
      }

      // Generate tokens
      const tokens = this.generateTokens(user);

      return {
        success: true,
        user: user as AuthUser,
        message: 'User registered successfully',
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
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Validate input
      const validation = this.validateLogin(credentials);
      if (!validation.isValid) {
        return {
          success: false,
          error: 'Validation failed',
          message: validation.errors.map(e => e.message).join(', '),
        };
      }

      // Find user
      const user = await prisma.user.findUnique({
        where: { email: credentials.email },
        include: {
          project: true,
          organization: true,
          userRoles: {
            include: { role: true },
          },
          userPermissions: {
            include: { permission: true },
          },
        },
      });

      if (!user) {
        return {
          success: false,
          error: 'Invalid credentials',
          message: 'Invalid email or password',
        };
      }

      // Check if user is active
      if (!user.isActive) {
        return {
          success: false,
          error: 'Account disabled',
          message: 'Your account has been disabled',
        };
      }

      // Verify password
      if (!user.password || !await bcrypt.compare(credentials.password, user.password)) {
        return {
          success: false,
          error: 'Invalid credentials',
          message: 'Invalid email or password',
        };
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      // Generate tokens
      const tokens = this.generateTokens(user, credentials.rememberMe);

      return {
        success: true,
        user: user as AuthUser,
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
   * Create a new project with template
   */
  async createProject(data: {
    name: string;
    slug: string;
    description?: string;
    templateId?: string;
  }): Promise<any> {
    try {
      // Validate slug
      if (!SLUG_REGEX.test(data.slug)) {
        throw new Error('Invalid project slug');
      }

      // Check if slug exists
      const existingProject = await prisma.project.findUnique({
        where: { slug: data.slug },
      });

      if (existingProject) {
        throw new Error('Project slug already exists');
      }

      // Get template
      const template = PROJECT_TEMPLATES.find(t => t.id === (data.templateId || 'saas'));

      // Create project
      const project = await prisma.project.create({
        data: {
          name: data.name,
          slug: data.slug,
          description: data.description,
          settings: JSON.stringify(template?.settings || {}),
        },
      });

      // Create roles and permissions from template
      if (template) {
        await this.setupProjectFromTemplate(project.id, template);
      }

      return project;
    } catch (error) {
      logger.error('Project creation error:', error as Error);
      throw error;
    }
  }

  /**
   * Setup project from template
   */
  private async setupProjectFromTemplate(projectId: string, template: React.FormEvent): Promise<void> {
    // Create system roles
    for (const roleConfig of SYSTEM_ROLES) {
      await prisma.role.create({
        data: {
          name: roleConfig.name,
          slug: roleConfig.slug,
          description: roleConfig.description,
          isSystem: roleConfig.isSystem,
          projectId,
        },
      });
    }

    // Create template roles
    for (const roleConfig of template.roles) {
      await prisma.role.create({
        data: {
          name: roleConfig.name,
          slug: roleConfig.slug,
          description: roleConfig.description,
          isSystem: roleConfig.isSystem,
          projectId,
        },
      });
    }

    // Create system permissions
    for (const permissionConfig of SYSTEM_PERMISSIONS) {
      await prisma.permission.create({
        data: {
          name: permissionConfig.name,
          resource: permissionConfig.resource,
          action: permissionConfig.action,
          description: permissionConfig.description,
          isSystem: permissionConfig.isSystem,
          projectId,
        },
      });
    }

    // Create template permissions
    for (const permissionConfig of template.permissions) {
      await prisma.permission.create({
        data: {
          name: permissionConfig.name,
          resource: permissionConfig.resource,
          action: permissionConfig.action,
          description: permissionConfig.description,
          isSystem: permissionConfig.isSystem,
          projectId,
        },
      });
    }

    // Assign permissions to roles
    await this.assignPermissionsToRoles(projectId, template);
  }

  /**
   * Assign permissions to roles
   */
  private async assignPermissionsToRoles(projectId: string, template: React.FormEvent): Promise<void> {
    const roles = await prisma.role.findMany({
      where: { projectId },
    });

    const permissions = await prisma.permission.findMany({
      where: { projectId },
    });

    for (const role of roles) {
      const roleConfig = template.roles.find((r: any) => r.slug === role.slug);
      if (roleConfig) {
        for (const permissionSlug of roleConfig.permissions) {
          const permission = permissions.find(p => 
            permissionSlug === '*:*' || 
            `${p.resource}:${p.action}` === permissionSlug
          );
          
          if (permission) {
            await prisma.rolePermission.create({
              data: {
                roleId: role.id,
                permissionId: permission.id,
                isActive: true,
              },
            });
          }
        }
      }
    }
  }

  /**
   * Assign default role to user
   */
  async assignDefaultRole(userId: string, projectId: string): Promise<void> {
    const defaultRole = await prisma.role.findFirst({
      where: {
        projectId,
        slug: 'user', // Default role from template
      },
    });

    if (defaultRole) {
      await prisma.userRole.create({
        data: {
          userId,
          roleId: defaultRole.id,
          isActive: true,
        },
      });
    }
  }

  /**
   * Generate JWT tokens
   */
  private generateTokens(user: User, rememberMe: boolean = false): { accessToken: string; refreshToken: string } {
    const payload = {
      userId: user.id,
      email: user.email,
      projectId: user.projectId,
      organizationId: user.organizationId,
    };

    // Set different expiration times based on rememberMe
    const accessTokenExpiry = rememberMe ? '30d' : AUTH_CONFIG.jwt.expiresIn;
    const refreshTokenExpiry = rememberMe ? '30d' : AUTH_CONFIG.jwt.refreshExpiresIn;

    const accessToken = jwt.sign(payload, AUTH_CONFIG.jwt.secret, {
      expiresIn: accessTokenExpiry,
    });

    const refreshToken = jwt.sign(payload, AUTH_CONFIG.jwt.secret, {
      expiresIn: refreshTokenExpiry,
    });

    return { accessToken, refreshToken };
  }

  /**
   * Verify JWT token
   */
  async verifyToken(token: string): Promise<any> {
    try {
      return jwt.verify(token, AUTH_CONFIG.jwt.secret);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  /**
   * Get user by ID with full context
   */
  async getUserById(userId: string): Promise<AuthUser | null> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          project: true,
          organization: true,
          userRoles: {
            include: { role: true },
          },
          userPermissions: {
            include: { permission: true },
          },
        },
      });

      return user as AuthUser;
    } catch (error) {
      logger.error('Get user error:', error as Error);
      return null;
    }
  }

  /**
   * Update user
   */
  async updateUser(userId: string, data: UserUpdateData): Promise<AuthUser | null> {
    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          name: data.name,
          email: data.email,
          isActive: data.isActive,
        },
        include: {
          project: true,
          organization: true,
          userRoles: {
            include: { role: true },
          },
          userPermissions: {
            include: { permission: true },
          },
        },
      });

      return user as AuthUser;
    } catch (error) {
      logger.error('Update user error:', error as Error);
      return null;
    }
  }

  /**
   * Validate registration data
   */
  private validateRegistration(data: RegisterData): ValidationResult {
    const errors = [];

    if (!data.name || data.name.trim().length < 2) {
      errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
    }

    if (!data.email || !EMAIL_REGEX.test(data.email)) {
      errors.push({ field: 'email', message: 'Valid email is required' });
    }

    if (!data.password || !this.validatePassword(data.password)) {
      errors.push({ field: 'password', message: 'Password does not meet requirements' });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate login data
   */
  private validateLogin(credentials: LoginCredentials): ValidationResult {
    const errors = [];

    if (!credentials.email || !EMAIL_REGEX.test(credentials.email)) {
      errors.push({ field: 'email', message: 'Valid email is required' });
    }

    if (!credentials.password || credentials.password.length < 1) {
      errors.push({ field: 'password', message: 'Password is required' });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate password strength
   */
  private validatePassword(password: string): boolean {
    if (password.length < PASSWORD_RULES.minLength) return false;
    if (PASSWORD_RULES.requireUppercase && !/[A-Z]/.test(password)) return false;
    if (PASSWORD_RULES.requireLowercase && !/[a-z]/.test(password)) return false;
    if (PASSWORD_RULES.requireNumbers && !/\d/.test(password)) return false;
    if (PASSWORD_RULES.requireSpecialChars && !new RegExp(`[${PASSWORD_RULES.specialChars}]`).test(password)) return false;
    return true;
  }

  /**
   * Generate URL-friendly slug
   */
  private generateSlug(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}

// Export singleton instance
export const authService = new AuthService();

/**
 * Get current user from request headers
 * Used in API routes to extract user information
 */
export async function getCurrentUser(request: NextRequest): Promise<any> {
  try {
    // Get authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7);
    
    // Verify JWT token
    const decoded = jwt.verify(token, AUTH_CONFIG.jwt.secret) as any;
    
    if (!decoded.userId) {
      return null;
    }

    // Get user from database with RBAC relationships
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        tenant: true,
        userRoles: {
          where: { isActive: true },
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true
                  }
                }
              }
            }
          }
        },
        userPermissions: {
          where: { isActive: true },
          include: {
            permission: true
          }
        }
      }
    });

    if (!user) {
      return null;
    }

    // Add permission checking method
    const userWithPermissions = {
      ...user,
      hasPermission: (permission: string) => {
        // Check direct user permissions
        const hasDirectPermission = user.userPermissions.some(userPerm => 
          userPerm.permission.name === permission
        );
        
        if (hasDirectPermission) {
          return true;
        }

        // Check permissions through roles
        const hasRolePermission = user.userRoles.some(userRole => 
          userRole.role.rolePermissions.some(rolePerm => 
            rolePerm.permission.name === permission
          )
        );

        return hasRolePermission;
      }
    };

    return userWithPermissions;
  } catch (error) {
    logger.error('Failed to get current user', error as Error, {
      context: 'getCurrentUser'
    });
    return null;
  }
}
