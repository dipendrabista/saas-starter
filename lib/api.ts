import { z } from 'zod';
import { logger } from '@/lib/logger';

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Validation schemas
export const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email address').optional(),
});

// API utility functions
export function createApiResponse<T>(
  data?: T,
  error?: string,
  message?: string
): ApiResponse<T> {
  return {
    success: !error,
    data,
    error,
    message,
  };
}

export function handleApiError(error: unknown): ApiResponse {
  logger.error('API Error:', error as Error);

  if (error instanceof z.ZodError) {
    return createApiResponse(
      undefined,
      error.errors.map((e) => e.message).join(', ')
    );
  }

  if (error instanceof Error) {
    return createApiResponse(undefined, error.message);
  }

  return createApiResponse(undefined, 'An unexpected error occurred');
}

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;
