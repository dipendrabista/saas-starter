/**
 * Super Admin Audit Logs Page
 * 
 * Comprehensive audit logging interface for super administrators
 */

'use client';

import { AuditDashboard } from '@/components/audit/AuditDashboard';
import { usePageAudit } from '@/lib/audit/hooks';

export default function SuperAdminAuditLogsPage() {
  // Log page access
  usePageAudit('Super Admin Audit Logs', {
    section: 'super_admin',
    accessLevel: 'super_admin',
  });

  return (
    <div className="container mx-auto py-6">
      <AuditDashboard />
    </div>
  );
}