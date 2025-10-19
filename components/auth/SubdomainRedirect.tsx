'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, H2, P, Lead } from '@/components/common/Typography';
import {
  Globe,
  ExternalLink,
  Copy,
  Check,
  ArrowRight,
  Building2,
  Users,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { logger } from '@/lib/logger';

interface SubdomainRedirectProps {
  tenantSubdomain: string;
  userName: string;
  userRole: string;
  onContinue: () => void;
}

export function SubdomainRedirect({
  tenantSubdomain,
  userName,
  userRole,
  onContinue,
}: SubdomainRedirectProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const subdomainUrl = `http://${tenantSubdomain}.localhost:3000`;
  const dashboardUrl = `${subdomainUrl}/dashboard`;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(subdomainUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      logger.error('Failed to copy URL:', error as Error);
    }
  };

  const handleRedirectToSubdomain = () => {
    setRedirecting(true);
    // Open subdomain in new tab
    window.open(dashboardUrl, '_blank');
    // Also redirect current tab after a delay
    setTimeout(() => {
      window.location.href = dashboardUrl;
    }, 1000);
  };

  const handleContinueOnMainDomain = () => {
    onContinue();
  };

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'tenant_admin':
        return 'You are the tenant administrator with full access to manage your organization.';
      case 'super_admin':
        return 'You are the super administrator with system-wide access.';
      default:
        return 'You have access to your organization features.';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'tenant_admin':
        return <Settings className="h-5 w-5" />;
      case 'super_admin':
        return <Building2 className="h-5 w-5" />;
      default:
        return <Users className="h-5 w-5" />;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-2xl">
        <Card className="border-2 border-primary/20 shadow-xl">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
              <Globe className="h-8 w-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">
              Welcome to Your Tenant, {userName}!
            </CardTitle>
            <CardDescription className="text-lg">
              Your tenant subdomain has been created successfully
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Role Information */}
            <div className="p-4 bg-blue-500/10 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-3 mb-2">
                {getRoleIcon(userRole)}
                <H2 className="text-lg font-semibold text-blue-900">
                  Your Role: {userRole}
                </H2>
              </div>
              <P className="text-blue-700 dark:text-blue-300 text-sm">
                {getRoleDescription(userRole)}
              </P>
            </div>

            {/* Subdomain Information */}
            <div className="p-6 bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 rounded-lg">
              <div className="flex items-center space-x-2 mb-4">
                <Globe className="h-5 w-5 text-primary" />
                <H2 className="text-lg font-semibold">Your Tenant Subdomain</H2>
              </div>

              <div className="space-y-4">
                <div>
                  <P className="text-sm text-muted-foreground mb-2">
                    Your dedicated tenant URL:
                  </P>
                  <div className="flex items-center space-x-2 p-4 bg-background border rounded-lg">
                    <code className="flex-1 text-sm font-mono text-primary">
                      {subdomainUrl}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyUrl}
                      className="flex items-center space-x-1"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      <span className="text-xs">
                        {copied ? 'Copied!' : 'Copy'}
                      </span>
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-yellow-500/10 border border-yellow-200 rounded-lg">
                  <P className="text-sm text-yellow-800">
                    <strong>Important:</strong> Bookmark this URL for easy
                    access to your tenant. This is your dedicated workspace
                    where you can manage your organization and team.
                  </P>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                  onClick={handleRedirectToSubdomain}
                  disabled={redirecting}
                  className="h-12 text-base font-medium"
                >
                  {redirecting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent mr-2" />
                      Redirecting...
                    </>
                  ) : (
                    <>
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Go to Your Tenant
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={handleContinueOnMainDomain}
                  className="h-12 text-base font-medium"
                >
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Continue on Main Domain
                </Button>
              </div>

              <div className="text-center">
                <P className="text-sm text-muted-foreground">
                  You can always access your tenant using the URL above
                </P>
              </div>
            </div>

            {/* Features Preview */}
            <div className="pt-6 border-t">
              <H2 className="text-lg font-semibold mb-4 text-center">
                What you can do in your tenant:
              </H2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Building2 className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <P className="text-sm font-medium">Manage Organizations</P>
                  <P className="text-xs text-muted-foreground">
                    Create and configure your organizations
                  </P>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <P className="text-sm font-medium">Team Management</P>
                  <P className="text-xs text-muted-foreground">
                    Invite and manage team members
                  </P>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Settings className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <P className="text-sm font-medium">Tenant Settings</P>
                  <P className="text-xs text-muted-foreground">
                    Configure your tenant preferences
                  </P>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
