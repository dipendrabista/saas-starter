'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { H1, H2, P, Lead } from '@/components/common/Typography';
import {
  Building2,
  Mail,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  UserPlus,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { logger } from '@/lib/logger';

interface InviteDetails {
  email: string;
  role: string;
  organization: {
    id: string;
    name: string;
    description: string | null;
    logo: string | null;
  };
  expiresAt: string;
}

export default function InviteAcceptancePage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;

  const [inviteDetails, setInviteDetails] = useState<InviteDetails | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchInviteDetails();
  }, [token]);

  const fetchInviteDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/invite/${token}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch invite details');
      }

      const result = await response.json();
      setInviteDetails(result.data);
    } catch (error: unknown) {
      logger.error('Error fetching invite details:', error as Error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptInvite = async () => {
    if (!inviteDetails) {
      setError('Invite details not found');
      return;
    }

    setAccepting(true);
    try {
      const response = await fetch(`/api/invite/${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: inviteDetails.email,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to accept invitation');
      }

      const result = await response.json();
      setSuccess(true);

      // Store authentication data for automatic login
      if (result.accessToken && result.refreshToken && result.user) {
        logger.info('Invite acceptance - Storing auth data:', {
          hasAccessToken: !!result.accessToken,
          hasRefreshToken: !!result.refreshToken,
          hasUser: !!result.user,
          userRole: result.user.role,
          redirectUrl: result.redirectUrl,
        });

        // Store in localStorage for cross-domain authentication
        localStorage.setItem('access_token', result.accessToken);
        localStorage.setItem('refresh_token', result.refreshToken);
        localStorage.setItem('user_data', JSON.stringify(result.user));
        localStorage.setItem('auth_timestamp', Date.now().toString());
        localStorage.setItem('auth_method', 'invite');

        logger.info('Invite acceptance - Auth data stored in localStorage');
      } else {
        logger.error('Invite acceptance - Missing auth data:', {
          hasAccessToken: !!result.accessToken,
          hasRefreshToken: !!result.refreshToken,
          hasUser: !!result.user,
        });
      }

      // Redirect to tenant subdomain after a short delay
      setTimeout(() => {
        if (result.redirectUrl) {
          // Use the redirect URL provided by the API (includes tenant subdomain)
          window.location.href = result.redirectUrl;
        } else {
          // Fallback to organization page
          router.push(`/organization/${result.organizationId}`);
        }
      }, 2000);
    } catch (error: unknown) {
      logger.error('Error accepting invitation:', error as Error);
      setError(error.message);
    } finally {
      setAccepting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isExpired =
    inviteDetails && new Date(inviteDetails.expiresAt) < new Date();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-64" />
          <div className="h-32 bg-muted rounded w-96" />
        </div>
      </div>
    );
  }

  if (error || !inviteDetails) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
              <XCircle className="h-8 w-8 text-destructive" />
            </div>
            <H2 className="mb-2 text-destructive">Invalid Invitation</H2>
            <P className="text-muted-foreground mb-6">
              {error || 'This invitation link is invalid or has expired.'}
            </P>
            <Button onClick={() => router.push('/')}>Go to Homepage</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <H2 className="mb-2 text-green-600 dark:text-green-400">
              Welcome to the Team!
            </H2>
            <P className="text-muted-foreground mb-6">
              You've successfully joined {inviteDetails.organization.name}.
              Redirecting you to the organization dashboard...
            </P>
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                <Building2 className="h-8 w-8 text-primary-foreground" />
              </div>
            </div>
            <H1 className="mb-2">You're Invited!</H1>
            <Lead className="text-muted-foreground">
              Join an organization and start collaborating
            </Lead>
          </div>

          {/* Invitation Card */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <UserPlus className="h-5 w-5 mr-2" />
                Team Invitation
              </CardTitle>
              <CardDescription>
                You've been invited to join an organization
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Organization Info */}
              <div className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                  {inviteDetails.organization.logo ? (
                    <img
                      src={inviteDetails.organization.logo}
                      alt={inviteDetails.organization.name}
                      className="h-8 w-8 rounded-lg object-cover"
                    />
                  ) : (
                    <Building2 className="h-6 w-6 text-primary-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <H2 className="mb-2">{inviteDetails.organization.name}</H2>
                  {inviteDetails.organization.description && (
                    <P className="text-sm text-muted-foreground">
                      {inviteDetails.organization.description}
                    </P>
                  )}
                </div>
              </div>

              {/* Invitation Details */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Email</span>
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{inviteDetails.email}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Role</span>
                  <Badge variant="secondary">{inviteDetails.role}</Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Expires</span>
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span
                      className={cn('text-sm', isExpired && 'text-destructive')}
                    >
                      {formatDate(inviteDetails.expiresAt)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Expired Warning */}
              {isExpired && (
                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                    <P className="text-destructive font-medium">
                      This invitation has expired
                    </P>
                  </div>
                  <P className="text-sm text-destructive mt-2">
                    Please contact the organization owner to request a new
                    invitation.
                  </P>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col space-y-3">
                {!isExpired ? (
                  <Button
                    onClick={handleAcceptInvite}
                    disabled={accepting}
                    className="w-full"
                    size="lg"
                  >
                    {accepting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Accepting Invitation...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Accept Invitation
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={() => router.push('/')}
                    className="w-full"
                    size="lg"
                  >
                    <ArrowRight className="h-4 w-4 mr-2" />
                    Go to Homepage
                  </Button>
                )}

                <Button
                  variant="outline"
                  onClick={() => router.push('/')}
                  className="w-full"
                >
                  Decline
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Security Note */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <P className="text-sm font-medium mb-2">Security Notice</P>
                  <P className="text-sm text-muted-foreground">
                    This invitation was sent to {inviteDetails.email}. If you
                    didn't expect this invitation, you can safely ignore this
                    email or contact the organization owner.
                  </P>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
