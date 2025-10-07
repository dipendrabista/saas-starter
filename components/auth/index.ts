/**
 * Authentication Components Index
 *
 * Centralized exports for all authentication-related components.
 * Copy this file to your new project for easy component imports.
 */

export { UserManagement } from './UserManagement';
export { RoleManagement } from './RoleManagement';
export { PermissionManagement } from './PermissionManagement';
export { ProjectConfiguration } from './ProjectConfiguration';
export { AuthProvider, withAuth, useProtectedRoute } from './AuthProvider';

// Export useAuth from the correct location
export { useAuth } from '@/hooks/useAuth';

// Re-export types for convenience
export type { AuthUser } from '@/lib/auth/types';
