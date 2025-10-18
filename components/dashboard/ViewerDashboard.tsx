/**
 * Viewer Dashboard
 *
 * Read-only dashboard for viewers with limited access
 */

'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import {
  Eye,
  Building2,
  FolderKanban,
  FileText,
  AlertCircle,
  Mail,
} from 'lucide-react';

export function ViewerDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <H1 className="mb-2">Welcome, {user?.name || 'Viewer'}!</H1>
        <P className="text-muted-foreground flex items-center gap-2">
          <Eye className="w-4 h-4" />
          You have read-only access
        </P>
      </div>

      {/* Notice */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <P className="font-medium text-blue-900 mb-2">Read-Only Access</P>
              <P className="text-sm text-blue-800">
                You can view resources but cannot make changes. Contact your
                administrator if you need additional permissions.
              </P>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Read-only Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              Organizations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">0</div>
            <P className="text-xs text-muted-foreground mt-2">You can view</P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <FolderKanban className="w-4 h-4" />
              Projects
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">0</div>
            <P className="text-xs text-muted-foreground mt-2">You can view</P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Files
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">0</div>
            <P className="text-xs text-muted-foreground mt-2">You can view</P>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions - View Only */}
      <Card>
        <CardHeader>
          <CardTitle>Available Actions</CardTitle>
          <CardDescription>
            Things you can do with your current permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => router.push('/organizations')}
            >
              <Building2 className="w-4 h-4 mr-2" />
              View Organizations
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => router.push('/profile')}
            >
              <Eye className="w-4 h-4 mr-2" />
              View My Profile
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Need More Access */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-purple-600" />
            Need More Access?
          </CardTitle>
          <CardDescription>
            Contact your administrator to request additional permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <P className="text-sm text-muted-foreground mb-4">
            If you need to create, edit, or manage resources, your administrator
            can grant you the necessary permissions.
          </P>
          <Button variant="outline" className="w-full">
            <Mail className="w-4 h-4 mr-2" />
            Contact Administrator
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
