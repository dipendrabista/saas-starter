/**
 * Generic Wizard Templates
 * 
 * Reusable wizard templates that can be used with DatabaseWizard
 * These templates are stored in frontend but user data goes to database
 */

import React from 'react';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { Select } from '@/components/common/Select';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { 
  User, 
  Mail, 
  Building, 
  Settings, 
  CheckCircle, 
  Sparkles,
  FileText,
  CreditCard,
  Shield,
  Zap,
  Upload,
  MapPin,
  Phone,
  Calendar,
  Globe
} from 'lucide-react';

// Generic Step Components
export const GenericSteps = {
  // Welcome Step
  Welcome: ({ onNext, title = "Welcome!", description, icon: Icon = Sparkles }: any) => (
    <div className="text-center space-y-6">
      <div className="flex justify-center">
        <div className="p-4 bg-primary/10 rounded-full">
          <Icon className="h-12 w-12 text-primary" />
        </div>
      </div>
      <div>
        <h3 className="text-2xl font-bold text-foreground mb-2">{title}</h3>
        {description && (
          <p className="text-muted-foreground">{description}</p>
        )}
      </div>
      <Button onClick={onNext} size="lg" className="w-full">
        Get Started
        <Zap className="h-4 w-4 ml-2" />
      </Button>
    </div>
  ),

  // Personal Information Form
  PersonalInfo: ({ data, setData, onNext, onPrevious, isFirstStep }: any) => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-foreground mb-2">Personal Information</h3>
        <p className="text-muted-foreground">Tell us about yourself</p>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Full Name *
          </label>
          <Input
            value={data.name || ''}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            placeholder="Enter your full name"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Email Address *
          </label>
          <Input
            type="email"
            value={data.email || ''}
            onChange={(e) => setData({ ...data, email: e.target.value })}
            placeholder="Enter your email"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Phone Number
          </label>
          <Input
            type="tel"
            value={data.phone || ''}
            onChange={(e) => setData({ ...data, phone: e.target.value })}
            placeholder="Enter your phone number"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Date of Birth
          </label>
          <Input
            type="date"
            value={data.dateOfBirth || ''}
            onChange={(e) => setData({ ...data, dateOfBirth: e.target.value })}
          />
        </div>
      </div>
      
      <div className="flex justify-between">
        {!isFirstStep && (
          <Button variant="outline" onClick={onPrevious}>
            Previous
          </Button>
        )}
        <Button 
          onClick={onNext} 
          disabled={!data.name || !data.email}
          className="ml-auto"
        >
          Next
        </Button>
      </div>
    </div>
  ),

  // Company Information Form
  CompanyInfo: ({ data, setData, onNext, onPrevious }: any) => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-foreground mb-2">Company Information</h3>
        <p className="text-muted-foreground">Tell us about your organization</p>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Company Name *
          </label>
          <Input
            value={data.companyName || ''}
            onChange={(e) => setData({ ...data, companyName: e.target.value })}
            placeholder="Enter company name"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Your Role *
          </label>
          <Select
            value={data.role || ''}
            onValueChange={(value) => setData({ ...data, role: value })}
          >
            <option value="">Select your role</option>
            <option value="ceo">CEO</option>
            <option value="cto">CTO</option>
            <option value="developer">Developer</option>
            <option value="designer">Designer</option>
            <option value="manager">Manager</option>
            <option value="other">Other</option>
          </Select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Company Size
          </label>
          <Select
            value={data.companySize || ''}
            onValueChange={(value) => setData({ ...data, companySize: value })}
          >
            <option value="">Select company size</option>
            <option value="1-10">1-10 employees</option>
            <option value="11-50">11-50 employees</option>
            <option value="51-200">51-200 employees</option>
            <option value="201-1000">201-1000 employees</option>
            <option value="1000+">1000+ employees</option>
          </Select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Industry
          </label>
          <Select
            value={data.industry || ''}
            onValueChange={(value) => setData({ ...data, industry: value })}
          >
            <option value="">Select industry</option>
            <option value="technology">Technology</option>
            <option value="finance">Finance</option>
            <option value="healthcare">Healthcare</option>
            <option value="education">Education</option>
            <option value="retail">Retail</option>
            <option value="other">Other</option>
          </Select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Website
          </label>
          <Input
            type="url"
            value={data.website || ''}
            onChange={(e) => setData({ ...data, website: e.target.value })}
            placeholder="https://yourcompany.com"
          />
        </div>
      </div>
      
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>
        <Button 
          onClick={onNext} 
          disabled={!data.companyName || !data.role}
        >
          Next
        </Button>
      </div>
    </div>
  ),

  // Preferences Form
  Preferences: ({ data, setData, onNext, onPrevious }: any) => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-foreground mb-2">Preferences</h3>
        <p className="text-muted-foreground">Customize your experience</p>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Theme Preference
          </label>
          <Select
            value={data.theme || 'auto'}
            onValueChange={(value) => setData({ ...data, theme: value })}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="auto">Auto (System)</option>
          </Select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Language
          </label>
          <Select
            value={data.language || 'en'}
            onValueChange={(value) => setData({ ...data, language: value })}
          >
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="zh">Chinese</option>
          </Select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Timezone
          </label>
          <Select
            value={data.timezone || 'UTC'}
            onValueChange={(value) => setData({ ...data, timezone: value })}
          >
            <option value="UTC">UTC</option>
            <option value="EST">Eastern Time</option>
            <option value="PST">Pacific Time</option>
            <option value="GMT">Greenwich Mean Time</option>
            <option value="CET">Central European Time</option>
          </Select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Notification Preferences
          </label>
          <div className="space-y-2">
            {['email', 'push', 'sms'].map((type) => (
              <label key={type} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={data.notifications?.[type] || false}
                  onChange={(e) => setData({
                    ...data,
                    notifications: {
                      ...data.notifications,
                      [type]: e.target.checked
                    }
                  })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-foreground capitalize">{type} notifications</span>
              </label>
            ))}
          </div>
        </div>
      </div>
      
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>
        <Button onClick={onNext}>
          Next
        </Button>
      </div>
    </div>
  ),

  // Confirmation Step
  Confirmation: ({ data, onComplete, onPrevious, isLastStep }: any) => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <div className="p-4 bg-green-100 dark:bg-green-900/20 rounded-full">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-2">Review & Confirm</h3>
        <p className="text-muted-foreground">Please review your information before completing</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Personal Info Summary */}
          {(data.name || data.email) && (
            <div>
              <h4 className="font-medium text-foreground mb-2">Personal Information</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                {data.name && <p>Name: {data.name}</p>}
                {data.email && <p>Email: {data.email}</p>}
                {data.phone && <p>Phone: {data.phone}</p>}
                {data.dateOfBirth && <p>Date of Birth: {data.dateOfBirth}</p>}
              </div>
            </div>
          )}
          
          {/* Company Info Summary */}
          {(data.companyName || data.role) && (
            <div>
              <h4 className="font-medium text-foreground mb-2">Company Information</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                {data.companyName && <p>Company: {data.companyName}</p>}
                {data.role && <p>Role: {data.role}</p>}
                {data.companySize && <p>Size: {data.companySize}</p>}
                {data.industry && <p>Industry: {data.industry}</p>}
                {data.website && <p>Website: {data.website}</p>}
              </div>
            </div>
          )}
          
          {/* Preferences Summary */}
          {(data.theme || data.language || data.timezone) && (
            <div>
              <h4 className="font-medium text-foreground mb-2">Preferences</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                {data.theme && <p>Theme: {data.theme}</p>}
                {data.language && <p>Language: {data.language}</p>}
                {data.timezone && <p>Timezone: {data.timezone}</p>}
                {data.notifications && (
                  <p>Notifications: {Object.keys(data.notifications).filter(k => data.notifications[k]).join(', ')}</p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>
        <Button onClick={onComplete} className="bg-green-600 hover:bg-green-700">
          <CheckCircle className="h-4 w-4 mr-2" />
          Complete Setup
        </Button>
      </div>
    </div>
  )
};

// Pre-defined Wizard Templates
export const WizardTemplates = {
  // User Onboarding Template
  userOnboarding: {
    id: 'user-onboarding',
    name: 'user-onboarding',
    title: 'User Onboarding',
    description: 'Complete onboarding process for new users',
    category: 'onboarding',
    theme: 'onboarding',
    size: 'lg',
    steps: [
      {
        id: 'welcome',
        title: 'Welcome',
        description: 'Welcome to our platform',
        icon: Sparkles,
        component: GenericSteps.Welcome
      },
      {
        id: 'personal-info',
        title: 'Personal Information',
        description: 'Tell us about yourself',
        icon: User,
        component: GenericSteps.PersonalInfo
      },
      {
        id: 'company-info',
        title: 'Company Information',
        description: 'Tell us about your organization',
        icon: Building,
        component: GenericSteps.CompanyInfo
      },
      {
        id: 'preferences',
        title: 'Preferences',
        description: 'Customize your experience',
        icon: Settings,
        component: GenericSteps.Preferences
      },
      {
        id: 'confirmation',
        title: 'Complete',
        description: 'Review and confirm your information',
        icon: CheckCircle,
        component: GenericSteps.Confirmation
      }
    ],
    metadata: {
      showProgress: true,
      showStepNumbers: true,
      allowSkip: true,
      allowBack: true,
      closeOnComplete: true,
      estimatedTime: '5-10 minutes',
      difficulty: 'beginner'
    }
  },

  // Project Setup Template
  projectSetup: {
    id: 'project-setup',
    name: 'project-setup',
    title: 'Project Setup',
    description: 'Create and configure a new project',
    category: 'project',
    theme: 'default',
    size: 'lg',
    steps: [
      {
        id: 'welcome',
        title: 'Project Setup',
        description: 'Let\'s create your new project',
        icon: FileText,
        component: ({ onNext }: any) => (
          <GenericSteps.Welcome
            onNext={onNext}
            title="Create New Project"
            description="Set up your project in just a few steps"
            icon={FileText}
          />
        )
      },
      {
        id: 'project-details',
        title: 'Project Details',
        description: 'Enter basic project information',
        icon: FileText,
        component: ({ data, setData, onNext, onPrevious }: any) => (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-semibold text-foreground mb-2">Project Details</h3>
              <p className="text-muted-foreground">Enter basic information about your project</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Project Name *
                </label>
                <Input
                  value={data.projectName || ''}
                  onChange={(e) => setData({ ...data, projectName: e.target.value })}
                  placeholder="Enter project name"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Description *
                </label>
                <Textarea
                  value={data.description || ''}
                  onChange={(e) => setData({ ...data, description: e.target.value })}
                  placeholder="Describe your project"
                  rows={4}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Category
                </label>
                <Select
                  value={data.category || ''}
                  onValueChange={(value) => setData({ ...data, category: value })}
                >
                  <option value="">Select category</option>
                  <option value="web-app">Web Application</option>
                  <option value="mobile-app">Mobile Application</option>
                  <option value="api">API</option>
                  <option value="desktop-app">Desktop Application</option>
                  <option value="other">Other</option>
                </Select>
              </div>
            </div>
            
            <div className="flex justify-between">
              <Button variant="outline" onClick={onPrevious}>
                Previous
              </Button>
              <Button 
                onClick={onNext} 
                disabled={!data.projectName || !data.description}
              >
                Next
              </Button>
            </div>
          </div>
        )
      },
      {
        id: 'confirmation',
        title: 'Review & Create',
        description: 'Review your project settings',
        icon: CheckCircle,
        component: GenericSteps.Confirmation
      }
    ],
    metadata: {
      showProgress: true,
      showStepNumbers: true,
      allowSkip: false,
      allowBack: true,
      closeOnComplete: true,
      estimatedTime: '3-5 minutes',
      difficulty: 'intermediate'
    }
  }
};

export default WizardTemplates;
