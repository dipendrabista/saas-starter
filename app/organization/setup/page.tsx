'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Label } from '@/components/common/Label';
import { FileUpload } from '@/components/common/FileUpload';
import { H1, H2, P, Lead } from '@/components/common/Typography';
import { Building2, Upload, ArrowRight, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { logger } from '@/lib/logger';

export default function OrganizationSetupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    website: '',
    logo: null as File | null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileSelect = (files: File[]) => {
    if (files.length > 0) {
      setFormData(prev => ({ ...prev, logo: files[0] }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Organization name is required';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Organization name must be at least 2 characters';
    } else if (formData.name.length > 100) {
      newErrors.name = 'Organization name must be less than 100 characters';
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }

    if (formData.website && !isValidUrl(formData.website)) {
      newErrors.website = 'Please enter a valid website URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleNext = () => {
    if (validateForm()) {
      setStep(2);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Create organization
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description || '');
      formDataToSend.append('website', formData.website || '');
      
      if (formData.logo) {
        formDataToSend.append('logo', formData.logo);
      }

      const response = await fetch('/api/organizations', {
        method: 'POST',
        body: formDataToSend,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create organization');
      }

      const result = await response.json();
      
      // Redirect to organization dashboard
      router.push(`/organization/${result.data.id}`);
    } catch (error: unknown) {
      logger.error('Error creating organization:', error as Error);
      setErrors({ submit: error.message || 'Failed to create organization' });
    } finally {
      setLoading(false);
    }
  };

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
            <H1 className="mb-2">Set up your organization</H1>
            <Lead className="text-muted-foreground">
              Create your organization to start collaborating with your team
            </Lead>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center space-x-4">
              <div className={cn(
                'flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium',
                step >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              )}>
                1
              </div>
              <div className={cn(
                'w-16 h-0.5',
                step >= 2 ? 'bg-primary' : 'bg-muted'
              )} />
              <div className={cn(
                'flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium',
                step >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              )}>
                2
              </div>
            </div>
          </div>

          {/* Step 1: Organization Details */}
          {step === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Organization Details</CardTitle>
                <CardDescription>
                  Tell us about your organization
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="name">Organization Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your organization name"
                    className={cn(errors.name && 'border-destructive')}
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive mt-2">{errors.name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe your organization (optional)"
                    rows={3}
                    className={cn(
                      'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                      errors.description && 'border-destructive'
                    )}
                  />
                  {errors.description && (
                    <p className="text-sm text-destructive mt-2">{errors.description}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    name="website"
                    type="url"
                    value={formData.website}
                    onChange={handleInputChange}
                    placeholder="https://your-organization.com"
                    className={cn(errors.website && 'border-destructive')}
                  />
                  {errors.website && (
                    <p className="text-sm text-destructive mt-2">{errors.website}</p>
                  )}
                </div>

                <div>
                  <Label>Organization Logo</Label>
                  <FileUpload
                    onFileSelect={handleFileSelect}
                    maxFiles={1}
                    maxSize={5}
                    acceptedTypes={['image/*']}
                    className="mt-2"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Upload a logo for your organization (optional)
                  </p>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleNext} className="flex items-center">
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Review and Create */}
          {step === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Review Organization</CardTitle>
                <CardDescription>
                  Review your organization details before creating
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Organization Name</Label>
                    <p className="text-lg font-medium">{formData.name}</p>
                  </div>

                  {formData.description && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                      <p className="text-sm">{formData.description}</p>
                    </div>
                  )}

                  {formData.website && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Website</Label>
                      <p className="text-sm">
                        <a href={formData.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          {formData.website}
                        </a>
                      </p>
                    </div>
                  )}

                  {formData.logo && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Logo</Label>
                      <div className="flex items-center space-x-2 mt-2">
                        <Upload className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm">{formData.logo.name}</p>
                      </div>
                    </div>
                  )}
                </div>

                {errors.submit && (
                  <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
                    <p className="text-sm text-destructive">{errors.submit}</p>
                  </div>
                )}

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button onClick={handleSubmit} disabled={loading} className="flex items-center">
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Create Organization
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
