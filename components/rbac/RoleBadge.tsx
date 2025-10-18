/**
 * Role Badge Component
 * 
 * Displays user role with custom name from RBAC system
 */

'use client';

import { useRoleDisplay } from '@/hooks/useRoleDisplay';
import { Badge } from '@/components/common/Badge';
import { Shield, Crown, User } from 'lucide-react';

interface RoleBadgeProps {
  role: string;
  showIcon?: boolean;
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  className?: string;
}

export function RoleBadge({ 
  role, 
  showIcon = true, 
  variant,
  className 
}: RoleBadgeProps) {
  const { displayName, isLoading } = useRoleDisplay(role);

  // Auto-detect variant based on role if not provided
  const badgeVariant = variant || getRoleBadgeVariant(role);

  if (isLoading) {
    return (
      <Badge variant="outline" className={className}>
        <span className="animate-pulse">Loading...</span>
      </Badge>
    );
  }

  return (
    <Badge variant={badgeVariant} className={className}>
      <span className="flex items-center gap-2">
        {showIcon && getRoleIcon(role)}
        {displayName}
      </span>
    </Badge>
  );
}

// Helper functions
function getRoleBadgeVariant(role: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  const roleUpper = role.toUpperCase();
  switch (roleUpper) {
    case 'tenant_admin':
    case 'super_admin':
      return 'default';
    case 'tenant_admin':
      return 'secondary';
    case 'organization_manager':
      return 'outline';
    default:
      return 'outline';
  }
}

function getRoleIcon(role: string) {
  const roleUpper = role.toUpperCase();
  switch (roleUpper) {
    case 'tenant_admin':
    case 'super_admin':
      return <Crown className="h-3 w-3" />;
    case 'tenant_admin':
    case 'organization_manager':
      return <Shield className="h-3 w-3" />;
    default:
      return <User className="h-3 w-3" />;
  }
}

