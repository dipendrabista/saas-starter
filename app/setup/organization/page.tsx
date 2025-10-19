'use client';

import { useState, useEffect } from 'react';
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
import { Input } from '@/components/common/Input';
import { Label } from '@/components/common/Label';
import { Badge } from '@/components/common/Badge';
import {
  Building2,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle,
  Settings,
  Calendar,
  Crown,
  Upload,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { makeAuthenticatedRequest } from '@/hooks/useAuth';
import { logger } from '@/lib/logger';

interface TenantData {
  id: string;
  name: string;
  domain: string | null;
  subdomain: string | null;
  logo: string | null;
  subscription: string;
  isActive: boolean;
  trialEndsAt: string | null;
  createdAt: string;
  updatedAt: string;
  settings: { [key: string]: unknown};
}

interface BillingPlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  popular?: boolean;
  description: string;
}

const billingPlans: BillingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    interval: 'month',
    features: [
      'Up to 5 team members',
      'Basic project management',
      'Email support',
      '1GB storage',
    ],
    description: 'Perfect for getting started',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 29,
    interval: 'month',
    features: [
      'Up to 25 team members',
      'Advanced project management',
      'Priority support',
      '10GB storage',
      'Custom integrations',
      'Analytics dashboard',
    ],
    popular: true,
    description: 'Best for growing teams',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 99,
    interval: 'month',
    features: [
      'Unlimited team members',
      'Advanced security features',
      '24/7 phone support',
      'Unlimited storage',
      'Custom integrations',
      'Advanced analytics',
      'SSO integration',
      'Custom branding',
    ],
    description: 'For large organizations',
  },
];

const industries = [
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'Retail',
  'Manufacturing',
  'Consulting',
  'Real Estate',
  'Media & Entertainment',
  'Non-profit',
  'Government',
  'Other',
];

export default function OrganizationSetupPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    industry: '',
  });

  const [selectedPlan, setSelectedPlan] = useState<string>('free');
  const [tenantData, setTenantData] = useState<TenantData | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchTenantData();
    } else if (!authLoading) {
      setLoading(false);
      setError('Please log in to access organization setup.');
    }
  }, [isAuthenticated, user, authLoading]);

  const fetchTenantData = async () => {
    try {
      setLoading(true);
      const response = await makeAuthenticatedRequest('/api/tenant');

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication required. Please log in.');
        }
        throw new Error('Failed to fetch tenant information');
      }

      const result = await response.json();
      setTenantData(result.data);

      // Pre-fill form with default values (not tenant data since we're creating organization)
      setFormData({
        name: '',
        logo: '',
        industry: '',
      });
    } catch (error: unknown) {
      logger.error('Error fetching tenant data:', error as Error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      // Create organization within the tenant
      const organizationResponse = await makeAuthenticatedRequest(
        '/api/organizations',
        {
          method: 'POST',
          body: JSON.stringify({
            name: formData.name,
            logo: formData.logo,
            description: `Organization in ${formData.industry} industry`,
            settings: {
              industry: formData.industry,
              selectedPlan: selectedPlan,
              setupCompleted: true,
            },
          }),
        }
      );

      if (!organizationResponse.ok) {
        const errorData = await organizationResponse.json();
        throw new Error(errorData.error || 'Failed to create organization');
      }

      setSuccess(
        'Default organization created successfully! Redirecting to your tenant...'
      );

      // Redirect to subdomain redirect page to show tenant URL and options
      setTimeout(() => {
        if (tenantData?.subdomain) {
          // Redirect to subdomain redirect page with tenant information
          const redirectUrl = `/auth/subdomain-redirect?subdomain=${tenantData.subdomain}&name=${encodeURIComponent(user?.name || '')}&role=${user?.role || 'tenant_admin'}`;
          router.push(redirectUrl);
        } else {
          // Fallback to main domain dashboard
          router.push('/dashboard');
        }
      }, 2000);
    } catch (error: unknown) {
      logger.error('Error creating organization:', error as Error);
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.name;
      case 2:
        return formData.industry;
      case 3:
        return selectedPlan;
      default:
        return false;
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="h-96 bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <H1 className="text-2xl font-bold text-destructive mb-4">
              Authentication Required
            </H1>
            <P className="text-muted-foreground mb-4">
              Please log in to access organization setup.
            </P>
            <P className="text-sm text-muted-foreground mb-4">
              If you're on a subdomain, please login from the main domain first.
            </P>
            <Button
              onClick={() => {
                // Redirect to main domain for login
                const mainDomain =
                  process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
                window.location.href = `${mainDomain}/auth/login`;
              }}
            >
              Go to Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <H1 className="text-3xl font-bold text-foreground">Welcome! Let's Get Started</H1>
              <Lead className="text-muted-foreground">
                Create your first organization to get started
              </Lead>
            </div>
          </div>

          {/* Tenant Information */}
          {tenantData && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Your Workspace</CardTitle>
                <CardDescription>
                  You're creating your first organization in this workspace
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <P className="font-medium">Tenant Name:</P>
                    <P className="text-muted-foreground">{tenantData.name}</P>
                  </div>
                  <div>
                    <P className="font-medium">Custom Domain:</P>
                    <P className="text-muted-foreground">
                      {tenantData.domain || 'Not set'} (Managed at tenant level)
                    </P>
                  </div>
                  <div>
                    <P className="font-medium">Subscription:</P>
                    <P className="text-muted-foreground">
                      {tenantData.subscription}
                    </P>
                  </div>
                  <div>
                    <P className="font-medium">Status:</P>
                    <P className="text-muted-foreground">
                      {tenantData.isActive ? 'Active' : 'Inactive'}
                    </P>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push('/tenant/settings')}
                    className="flex items-center gap-2"
                  >
                    <Settings className="h-4 w-4" />
                    Update Tenant Information
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={cn(
                    'flex items-center justify-center w-8 h-8 rounded-full border-2',
                    currentStep >= step
                      ? 'bg-primary border-primary text-primary-foreground'
                      : 'bg-background border-muted text-muted-foreground'
                  )}
                >
                  {currentStep > step ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <span className="text-sm font-medium">{step}</span>
                  )}
                </div>
                <div className="ml-2">
                  <P
                    className={cn(
                      'text-sm font-medium',
                      currentStep >= step
                        ? 'text-primary'
                        : 'text-muted-foreground'
                    )}
                  >
                    {step === 1 && 'Organization Info'}
                    {step === 2 && 'Industry'}
                    {step === 3 && 'Billing Plan'}
                  </P>
                </div>
                {step < 3 && (
                  <div
                    className={cn(
                      'w-16 h-0.5 mx-4',
                      currentStep > step ? 'bg-primary' : 'bg-muted'
                    )}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-200 rounded-lg flex items-center gap-4">
            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            <P className="text-green-800">{success}</P>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-200 rounded-lg flex items-center gap-4">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
            <P className="text-red-800">{error}</P>
          </div>
        )}

        {/* Step Content */}
        <Card>
          <CardHeader>
            <CardTitle>
              {currentStep === 1 && 'Organization Information'}
              {currentStep === 2 && 'Industry'}
              {currentStep === 3 && 'Choose Your Plan'}
            </CardTitle>
            <CardDescription>
              {currentStep === 1 && 'Set up your first organization'}
              {currentStep === 2 && 'Select your industry'}
              {currentStep === 3 && 'Choose your billing plan'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Step 1: Organization Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Organization Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Enter your organization name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logo">Logo URL</Label>
                  <Input
                    id="logo"
                    value={formData.logo}
                    onChange={(e) => handleInputChange('logo', e.target.value)}
                    placeholder="https://example.com/logo.png"
                  />
                </div>
              </div>
            )}

            {/* Step 2: Industry */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="industry">Industry *</Label>
                  <select
                    id="industry"
                    value={formData.industry}
                    onChange={(e) =>
                      handleInputChange('industry', e.target.value)
                    }
                    className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">Select your industry</option>
                    {industries.map((industry) => (
                      <option key={industry} value={industry}>
                        {industry}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-4 bg-blue-500/10 border border-blue-200 rounded-lg">
                  <P className="text-sm text-blue-800">
                    <strong>Note:</strong> Your organization will be accessible
                    through your tenant subdomain. Domain management is handled
                    at the tenant level for better security and control.
                  </P>
                </div>
              </div>
            )}

            {/* Step 3: Billing Plan */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {billingPlans.map((plan) => (
                    <Card
                      key={plan.id}
                      className={cn(
                        'cursor-pointer transition-all',
                        selectedPlan === plan.id
                          ? 'ring-2 ring-primary border-primary'
                          : 'hover:border-primary/50',
                        plan.popular && 'border-primary'
                      )}
                      onClick={() => setSelectedPlan(plan.id)}
                    >
                      <CardHeader className="text-center">
                        {plan.popular && (
                          <Badge className="mb-2">Most Popular</Badge>
                        )}
                        <CardTitle className="text-xl">{plan.name}</CardTitle>
                        <div className="text-3xl font-bold text-foreground">
                          ${plan.price}
                          <span className="text-sm font-normal text-muted-foreground">
                            /{plan.interval}
                          </span>
                        </div>
                        <P className="text-sm text-muted-foreground">
                          {plan.description}
                        </P>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-center gap-2">
                              <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                              <span className="text-sm">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>

              {currentStep < 3 ? (
                <Button onClick={nextStep} disabled={!isStepValid()}>
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSave}
                  disabled={saving || !isStepValid()}
                >
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Completing Setup...
                    </>
                  ) : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Complete Setup
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
