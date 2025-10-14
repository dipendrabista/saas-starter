/**
 * Admin Audit Logs Page
 * 
 * View and manage audit logs
 */

'use client';

import { Shield, Activity, AlertTriangle, FileText } from 'lucide-react';
import { AuditLogsTable } from '@/components/audit/AuditLogsTable';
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
          Track all system activities and user actions for security and compliance.
        </Lead>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-6 border rounded-lg bg-card">
          <div className="flex items-center gap-3">
            <Activity className="h-5 w-5 text-blue-600" />
            <div>
              <div className="text-2xl font-bold">--</div>
              <div className="text-sm text-muted-foreground">Total Events</div>
            </div>
          </div>
        </div>

        <div className="p-6 border rounded-lg bg-card">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-green-600" />
            <div>
              <div className="text-2xl font-bold">--</div>
              <div className="text-sm text-muted-foreground">Today</div>
            </div>
          </div>
        </div>

        <div className="p-6 border rounded-lg bg-card">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
            <div>
              <div className="text-2xl font-bold">--</div>
              <div className="text-sm text-muted-foreground">Critical</div>
            </div>
          </div>
        </div>

        <div className="p-6 border rounded-lg bg-card">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-purple-600" />
            <div>
              <div className="text-2xl font-bold">--</div>
              <div className="text-sm text-muted-foreground">Failed Logins</div>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="border rounded-lg bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        <AuditLogsTable showFilters={true} />
      </div>
    </div>
  );
}

