/**
 * Tenant Service Types
 * 
 * Defines TypeScript interfaces for the multitenancy system.
 */

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain?: string;
  subdomain?: string;
  logo?: string;
  settings?: string; // JSON string
  subscription: string;
  isActive: boolean;
  trialEndsAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTenantData {
  name: string;
  slug: string;
  domain?: string;
  subdomain?: string;
  logo?: string;
  settings?: Record<string, any>;
  subscription?: string;
  trialEndsAt?: Date;
}

export interface UpdateTenantData {
  name?: string;
  slug?: string;
  domain?: string;
  subdomain?: string;
  logo?: string;
  settings?: Record<string, any>;
  subscription?: string;
  isActive?: boolean;
  trialEndsAt?: Date;
}

export interface TenantContext {
  tenant: Tenant;
  isSuperAdmin: boolean;
  userRole: string;
}

export interface TenantDetectionResult {
  tenant: Tenant | null;
  detectionMethod: 'subdomain' | 'domain' | 'header' | 'none';
  error?: string;
}

export interface TenantSettings {
  // Branding
  logo?: string;
  primaryColor?: string;
  secondaryColor?: string;
  
  // Features
  features?: {
    userManagement?: boolean;
    fileUpload?: boolean;
    analytics?: boolean;
    apiAccess?: boolean;
  };
  
  // Limits
  limits?: {
    maxUsers?: number;
    maxStorage?: number; // in GB
    maxApiCalls?: number;
  };
  
  // Customization
  customization?: {
    customDomain?: boolean;
    whiteLabel?: boolean;
    customEmail?: boolean;
  };
}

export interface TenantStats {
  totalUsers: number;
  activeUsers: number;
  totalFiles: number;
  totalStorage: number; // in bytes
  lastActivity: Date;
  subscriptionStatus: string;
  trialDaysRemaining?: number;
}

// Tenant invitation types
export interface TenantInvitation {
  id: string;
  tenantId: string;
  email: string;
  role: string;
  invitedBy: string;
  token: string;
  expiresAt: Date;
  acceptedAt?: Date;
  isAccepted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTenantInvitationData {
  email: string;
  role: string;
  invitedBy: string;
  expiresInDays?: number;
}

// Tenant billing types
export interface TenantBilling {
  tenantId: string;
  stripeCustomerId?: string;
  subscriptionId?: string;
  plan: string;
  status: string;
  currentPeriodEnd?: Date;
  trialEndsAt?: Date;
  cancelAtPeriodEnd: boolean;
  lastPaymentFailedAt?: Date;
  retryCount: number;
}

// Tenant analytics types
export interface TenantAnalytics {
  tenantId: string;
  period: 'day' | 'week' | 'month' | 'year';
  startDate: Date;
  endDate: Date;
  metrics: {
    activeUsers: number;
    newUsers: number;
    totalSessions: number;
    averageSessionDuration: number;
    totalApiCalls: number;
    totalStorageUsed: number;
    totalFilesUploaded: number;
  };
}
