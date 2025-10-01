/**
 * Authentication Validation
 *
 * Input validation for authentication endpoints.
 * Copy this file to your new project for validation.
 */

import { z } from 'zod';

// Login validation schema
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  projectSlug: z.string().optional(),
  organizationSlug: z.string().optional(),
});

// Registration validation schema
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain uppercase, lowercase, and number'),
  projectSlug: z.string().optional(),
  organizationSlug: z.string().optional(),
  projectName: z.string().optional(),
  organizationName: z.string().optional(),
});

// Password reset validation schema
export const passwordResetSchema = z.object({
  email: z.string().email('Invalid email address'),
});

// Password update validation schema
export const passwordUpdateSchema = z.object({
  currentPassword: z.string().min(6, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain uppercase, lowercase, and number'),
});

// User update validation schema
export const userUpdateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email address').optional(),
  isActive: z.boolean().optional(),
});

// Role creation validation schema
export const roleCreateSchema = z.object({
  name: z.string().min(2, 'Role name must be at least 2 characters'),
  slug: z.string().min(2, 'Role slug must be at least 2 characters'),
  description: z.string().optional(),
  projectId: z.string().optional(),
  organizationId: z.string().optional(),
  permissions: z.array(z.string()).min(1, 'At least one permission is required'),
  isSystem: z.boolean().optional(),
});

// Permission creation validation schema
export const permissionCreateSchema = z.object({
  name: z.string().min(2, 'Permission name must be at least 2 characters'),
  resource: z.string().min(2, 'Resource must be at least 2 characters'),
  action: z.string().min(2, 'Action must be at least 2 characters'),
  description: z.string().optional(),
  projectId: z.string().optional(),
  conditions: z.record(z.any()).optional(),
  isSystem: z.boolean().optional(),
});

// Project creation validation schema
export const projectCreateSchema = z.object({
  name: z.string().min(2, 'Project name must be at least 2 characters'),
  slug: z.string().min(2, 'Project slug must be at least 2 characters'),
  description: z.string().optional(),
  settings: z.record(z.any()).optional(),
});

// Validation functions
export function validateLoginCredentials(data: unknown) {
  try {
    loginSchema.parse(data);
    return { isValid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      };
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Validation error', code: 'unknown' }]
    };
  }
}

export function validateRegisterData(data: unknown) {
  try {
    registerSchema.parse(data);
    return { isValid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      };
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Validation error', code: 'unknown' }]
    };
  }
}

export function validatePasswordReset(data: unknown) {
  try {
    passwordResetSchema.parse(data);
    return { isValid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      };
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Validation error', code: 'unknown' }]
    };
  }
}

export function validatePasswordUpdate(data: unknown) {
  try {
    passwordUpdateSchema.parse(data);
    return { isValid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      };
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Validation error', code: 'unknown' }]
    };
  }
}

export function validateUserUpdate(data: unknown) {
  try {
    userUpdateSchema.parse(data);
    return { isValid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      };
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Validation error', code: 'unknown' }]
    };
  }
}

export function validateRoleCreate(data: unknown) {
  try {
    roleCreateSchema.parse(data);
    return { isValid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      };
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Validation error', code: 'unknown' }]
    };
  }
}

export function validatePermissionCreate(data: unknown) {
  try {
    permissionCreateSchema.parse(data);
    return { isValid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      };
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Validation error', code: 'unknown' }]
    };
  }
}

export function validateProjectCreate(data: unknown) {
  try {
    projectCreateSchema.parse(data);
    return { isValid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      };
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Validation error', code: 'unknown' }]
    };
  }
}
