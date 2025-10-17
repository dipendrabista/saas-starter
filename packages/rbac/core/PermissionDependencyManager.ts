/**
 * Permission Dependency Manager
 *
 * Handles automatic permission selection based on dependencies
 */

import { Permission, PermissionDependency } from '../types';

export class PermissionDependencyManager {
  private dependencies: Map<string, Set<string>> = new Map();
  private permissions: Map<string, Permission> = new Map();

  /**
   * Initialize with permissions and their dependencies
   */
  initialize(permissions: Permission[], dependencies: PermissionDependency[]) {
    // Store permissions
    permissions.forEach((p) => {
      this.permissions.set(p.id, p);
    });

    // Build dependency graph
    dependencies.forEach((dep) => {
      if (!this.dependencies.has(dep.permissionId)) {
        this.dependencies.set(dep.permissionId, new Set());
      }
      this.dependencies.get(dep.permissionId)!.add(dep.dependsOnId);
    });
  }

  /**
   * Get all required dependencies for a permission
   */
  getDependencies(permissionId: string): Set<string> {
    const result = new Set<string>();
    const visited = new Set<string>();

    const traverse = (id: string) => {
      if (visited.has(id)) return;
      visited.add(id);

      const deps = this.dependencies.get(id);
      if (deps) {
        deps.forEach((depId) => {
          result.add(depId);
          traverse(depId);
        });
      }
    };

    traverse(permissionId);
    return result;
  }

  /**
   * Get all permissions that depend on this permission
   */
  getDependents(permissionId: string): Set<string> {
    const result = new Set<string>();

    this.dependencies.forEach((deps, permId) => {
      if (deps.has(permissionId)) {
        result.add(permId);
      }
    });

    return result;
  }

  /**
   * Auto-select dependencies when a permission is selected
   */
  autoSelectDependencies(
    selectedPermissions: Set<string>,
    newPermissionId: string
  ): Set<string> {
    const result = new Set(selectedPermissions);
    result.add(newPermissionId);

    const dependencies = this.getDependencies(newPermissionId);
    dependencies.forEach((depId) => result.add(depId));

    return result;
  }

  /**
   * Auto-deselect dependents when a permission is deselected
   */
  autoDeselectDependents(
    selectedPermissions: Set<string>,
    removedPermissionId: string
  ): Set<string> {
    const result = new Set(selectedPermissions);
    result.delete(removedPermissionId);

    const dependents = this.getDependents(removedPermissionId);
    dependents.forEach((depId) => result.delete(depId));

    return result;
  }

  /**
   * Validate that all dependencies are met
   */
  validatePermissions(selectedPermissions: Set<string>): {
    valid: boolean;
    missing: Map<string, Set<string>>; // permissionId -> missing dependencies
  } {
    const missing = new Map<string, Set<string>>();

    selectedPermissions.forEach((permId) => {
      const deps = this.getDependencies(permId);
      const missingDeps = new Set<string>();

      deps.forEach((depId) => {
        if (!selectedPermissions.has(depId)) {
          missingDeps.add(depId);
        }
      });

      if (missingDeps.size > 0) {
        missing.set(permId, missingDeps);
      }
    });

    return {
      valid: missing.size === 0,
      missing,
    };
  }

  /**
   * Get permission by ID
   */
  getPermission(permissionId: string): Permission | undefined {
    return this.permissions.get(permissionId);
  }

  /**
   * Get dependency message for UI
   */
  getDependencyMessage(permissionId: string): string | null {
    const deps = this.getDependencies(permissionId);
    if (deps.size === 0) return null;

    const depNames = Array.from(deps)
      .map((id) => this.getPermission(id)?.name || id)
      .join(', ');

    return `This permission requires: ${depNames}`;
  }

  /**
   * Get dependent message for UI
   */
  getDependentMessage(permissionId: string): string | null {
    const dependents = this.getDependents(permissionId);
    if (dependents.size === 0) return null;

    const depNames = Array.from(dependents)
      .map((id) => this.getPermission(id)?.name || id)
      .join(', ');

    return `Removing this will also remove: ${depNames}`;
  }
}

// Default permission dependencies
export const DEFAULT_PERMISSION_DEPENDENCIES: PermissionDependency[] = [
  // User management
  { permissionId: 'user:create', dependsOnId: 'user:read', isRequired: true },
  { permissionId: 'user:update', dependsOnId: 'user:read', isRequired: true },
  { permissionId: 'user:delete', dependsOnId: 'user:read', isRequired: true },

  // Role management
  { permissionId: 'role:create', dependsOnId: 'role:read', isRequired: true },
  { permissionId: 'role:update', dependsOnId: 'role:read', isRequired: true },
  { permissionId: 'role:delete', dependsOnId: 'role:read', isRequired: true },
  { permissionId: 'role:assign', dependsOnId: 'role:read', isRequired: true },
  { permissionId: 'role:assign', dependsOnId: 'user:read', isRequired: true },

  // Permission management
  {
    permissionId: 'permission:create',
    dependsOnId: 'permission:read',
    isRequired: true,
  },
  {
    permissionId: 'permission:update',
    dependsOnId: 'permission:read',
    isRequired: true,
  },
  {
    permissionId: 'permission:delete',
    dependsOnId: 'permission:read',
    isRequired: true,
  },
  {
    permissionId: 'permission:assign',
    dependsOnId: 'permission:read',
    isRequired: true,
  },
  {
    permissionId: 'permission:assign',
    dependsOnId: 'role:read',
    isRequired: true,
  },
];

// Singleton instance
let instance: PermissionDependencyManager | null = null;

export function getPermissionDependencyManager(): PermissionDependencyManager {
  if (!instance) {
    instance = new PermissionDependencyManager();
    // Don't auto-initialize with hardcoded data
    // Use loadFromDatabase() method to load dependencies dynamically
  }
  return instance;
}

/**
 * Load dependencies from database (to be called from API or components)
 * @param prisma PrismaClient instance
 */
export async function loadDependenciesFromDatabase(
  prisma: any
): Promise<PermissionDependency[]> {
  const dbDependencies = await prisma.permissionDependency.findMany({
    orderBy: {
      permissionId: 'asc',
    },
  });

  return dbDependencies.map((d: any) => ({
    permissionId: d.permissionId,
    dependsOnId: d.dependsOnId,
    isRequired: d.isRequired,
    description: d.description,
  }));
}
