/**
 * Tenant Inactive Page
 * 
 * Shown when a tenant account is inactive.
 * Provides information and contact details.
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, P } from '@/components/common/Typography';
import { AlertTriangle, Mail, Phone } from 'lucide-react';
import Link from 'next/link';

export default function TenantInactivePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <CardTitle>Account Inactive</CardTitle>
          <CardDescription>
            This tenant account is currently inactive
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="text-center">
            <P className="text-muted-foreground">
              Your account has been temporarily suspended or is no longer active. 
              This could be due to payment issues, policy violations, or account closure.
            </P>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-3 p-4 bg-muted rounded-lg">
              <Mail className="h-5 w-5 text-primary" />
              <div>
                <P className="font-medium">Contact Support</P>
                <P className="text-sm text-muted-foreground">
                  support@yourapp.com
                </P>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-4 bg-muted rounded-lg">
              <Phone className="h-5 w-5 text-primary" />
              <div>
                <P className="font-medium">Call Us</P>
                <P className="text-sm text-muted-foreground">
                  +1 (555) 123-4567
                </P>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Button asChild className="w-full">
              <Link href="mailto:support@yourapp.com">
                <Mail className="h-4 w-4 mr-2" />
                Email Support
              </Link>
            </Button>
            
            <Button variant="outline" asChild className="w-full">
              <Link href="/">
                Return to Home
              </Link>
            </Button>
          </div>

          <div className="text-center">
            <P className="text-xs text-muted-foreground">
              If you believe this is an error, please contact our support team immediately.
            </P>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
