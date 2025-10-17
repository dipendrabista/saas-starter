/**
 * Modular RBAC System
 *
 * A complete, flexible, and reusable Role-Based Access Control system
 * for SaaS applications with multi-tenant support
 *
 * @package @saas-starter/rbac
 * @version 1.0.0
 */

// Types
export * from './types';

// Core Managers
export {
  PermissionDependencyManager,
  getPermissionDependencyManager,
  DEFAULT_PERMISSION_DEPENDENCIES,
} from './core/PermissionDependencyManager';

export {
  RoleTemplateManager,
  getRoleTemplateManager,
  DEFAULT_ROLE_TEMPLATES,
} from './core/RoleTemplateManager';

export {
  RoleCloningManager,
  getRoleCloningManager,
} from './core/RoleCloningManager';

export {
  BulkAssignmentManager,
  getBulkAssignmentManager,
} from './core/BulkAssignmentManager';

// Main RBAC Class
export class RBAC {
  private static instance: RBAC | null = null;

  // Lazy initialization to avoid circular dependency
  private _dependencies: any = null;
  private _templates: any = null;
  private _cloning: any = null;
  private _bulk: any = null;

  // Getters with lazy initialization
  public get dependencies() {
    if (!this._dependencies) {
      const {
        getPermissionDependencyManager,
      } = require('./core/PermissionDependencyManager');
      this._dependencies = getPermissionDependencyManager();
    }
    return this._dependencies;
  }

  public get templates() {
    if (!this._templates) {
      const { getRoleTemplateManager } = require('./core/RoleTemplateManager');
      this._templates = getRoleTemplateManager();
    }
    return this._templates;
  }

  public get cloning() {
    if (!this._cloning) {
      const { getRoleCloningManager } = require('./core/RoleCloningManager');
      this._cloning = getRoleCloningManager();
    }
    return this._cloning;
  }

  public get bulk() {
    if (!this._bulk) {
      const {
        getBulkAssignmentManager,
      } = require('./core/BulkAssignmentManager');
      this._bulk = getBulkAssignmentManager();
    }
    return this._bulk;
  }

  // Private constructor for singleton pattern
  // @ts-ignore - Static method can access private constructor
  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): RBAC {
    if (!RBAC.instance) {
      // @ts-ignore - Static factory method can access private constructor
      RBAC.instance = new RBAC();
    }
    return RBAC.instance;
  }

  /**
   * Initialize RBAC system
   */
  async initialize(options: {
    permissions?: any[];
    dependencies?: any[];
    templates?: any[];
  }) {
    if (options.permissions && options.dependencies) {
      this.dependencies.initialize(options.permissions, options.dependencies);
    }

    if (options.templates) {
      this.templates.initialize(options.templates);
    }
  }

  /**
   * Quick setup with defaults
   */
  static quickSetup(): RBAC {
    const rbac = RBAC.getInstance();
    // Templates are already initialized with defaults
    return rbac;
  }
}

// Export singleton instance
export const rbac = RBAC.getInstance();

// Default export
export default RBAC;
