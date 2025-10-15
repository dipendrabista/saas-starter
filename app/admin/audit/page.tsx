/**
 * Admin Audit Logs Page
 *
 * View and manage audit logs with database-driven statistics
 */

'use client';

import { Shield } from 'lucide-react';
import { AuditLogsTable } from '@/components/audit/AuditLogsTable';
import { AuditStats } from '@/components/audit/AuditStats';
import { H1, Lead } from '@/components/common/Typography';

export default function AdminAuditPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <H1>Audit Logs</H1>
        </div>
        <Lead className="text-muted-foreground">
          Track all system activities and user actions for security and
          compliance.
        </Lead>
      </div>

      {/* Database-Driven Statistics */}
      <AuditStats />

      {/* Audit Logs Table with Database-Driven Filters */}
      <div className="border rounded-lg bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        <AuditLogsTable showFilters={true} />
      </div>
    </div>
  );
}
