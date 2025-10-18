/**
 * Guest Dashboard
 *
 * Minimal dashboard for guest users with very limited access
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
import {
  UserCircle,
  Mail,
  AlertTriangle,
  ArrowRight,
  Shield,
  CheckCircle,
  Eye,
  FileText,
} from 'lucide-react';

export function GuestDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Welcome Section */}
      <div className="text-center">
        <div className="mx-auto w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mb-4">
          <UserCircle className="w-12 h-12 text-orange-600" />
        </div>
        <H1 className="text-3xl mb-2">Welcome, {user?.name || 'Guest'}!</H1>
        <P className="text-muted-foreground">
          You're currently accessing as a guest user
        </P>
      </div>

      {/* Limited Access Notice */}
      <Card className="bg-orange-50 border-orange-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <P className="font-medium text-orange-900 mb-2">
                Limited Access Account
              </P>
              <P className="text-sm text-orange-800">
                As a guest, you have restricted access to the platform. Upgrade
                your account or contact an administrator for full access.
              </P>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* What You Can Do */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            What You Can Access
          </CardTitle>
          <CardDescription>
            Features available with your current guest access
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
              <Eye className="w-5 h-5 text-primary" />
              <div>
                <P className="font-medium">View Shared Projects</P>
                <P className="text-xs text-muted-foreground">
                  Access projects that have been shared with you
                </P>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
              <FileText className="w-5 h-5 text-primary" />
              <div>
                <P className="font-medium">View Shared Files</P>
                <P className="text-xs text-muted-foreground">
                  Read files that have been shared with you
                </P>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
              <UserCircle className="w-5 h-5 text-primary" />
              <div>
                <P className="font-medium">Manage Profile</P>
                <P className="text-xs text-muted-foreground">
                  Update your basic profile information
                </P>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade/Request Access */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-900">
              <Shield className="w-5 h-5" />
              Request Full Access
            </CardTitle>
            <CardDescription>
              Ask an administrator to upgrade your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => router.push('/settings')}
            >
              <Mail className="w-4 h-4 mr-2" />
              Contact Administrator
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-teal-50 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-900">
              <ArrowRight className="w-5 h-5" />
              Upgrade Account
            </CardTitle>
            <CardDescription>Get full access to all features</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full"
              onClick={() => router.push('/subscription')}
            >
              View Plans
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Help Section */}
      <Card>
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
          <CardDescription>Learn what you can do next</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">1</span>
              </div>
              <div>
                <P className="font-medium">Complete Your Profile</P>
                <P className="text-sm text-muted-foreground">
                  Add your information to personalize your experience
                </P>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">2</span>
              </div>
              <div>
                <P className="font-medium">Request Access</P>
                <P className="text-sm text-muted-foreground">
                  Contact an administrator to get access to more features
                </P>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">3</span>
              </div>
              <div>
                <P className="font-medium">Explore Shared Resources</P>
                <P className="text-sm text-muted-foreground">
                  View projects and files that have been shared with you
                </P>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
