'use client';

import { Suspense, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { OnboardingWelcome } from '@/components/onboarding/OnboardingWelcome';
import { OnboardingProgress } from '@/components/onboarding/OnboardingProgress';
import { OnboardingTours } from '@/components/onboarding/OnboardingTours';
import { OnboardingRecommendations } from '@/components/onboarding/OnboardingRecommendations';
import { OnboardingAnalytics } from '@/components/onboarding/OnboardingAnalytics';
import { OnboardingMonitoring } from '@/components/onboarding/OnboardingMonitoring';
import { InteractiveChecklist } from '@/components/onboarding/InteractiveChecklist';
import { ABTestingDashboard } from '@/components/onboarding/ABTestingDashboard';
import { PredictiveAnalyticsDashboard } from '@/components/onboarding/PredictiveAnalyticsDashboard';
import { SmartOnboardingFlow } from '@/components/onboarding/SmartOnboardingFlow';
import { OnboardingTracker } from '@/components/onboarding/OnboardingTracker';
import { LazyOnboardingStep } from '@/components/onboarding/LazyOnboardingStep';
import { MobileOnboardingStep } from '@/components/onboarding/MobileOnboardingStep';
import { ResponsiveOnboardingLayout } from '@/components/onboarding/ResponsiveOnboardingLayout';
import { AdvancedTourOverlay } from '@/components/onboarding/AdvancedTourOverlay';
import { TourOverlay } from '@/components/onboarding/TourOverlay';
import { TourProvider } from '@/components/onboarding/TourProvider';
import { 
  RefreshCw, 
  BarChart3, 
  Activity, 
  CheckSquare, 
  FlaskConical, 
  Brain, 
  Zap,
  Settings,
  Eye,
  EyeOff
} from 'lucide-react';

export default function OnboardingPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics' | 'monitoring' | 'checklist' | 'ab-testing' | 'predictive' | 'smart-flow' | 'tracker' | 'mobile' | 'responsive'>('overview');
  const [showAdvancedFeatures, setShowAdvancedFeatures] = useState(false);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: RefreshCw },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'monitoring', label: 'Monitoring', icon: Activity },
    { id: 'checklist', label: 'Checklist', icon: CheckSquare },
    { id: 'ab-testing', label: 'A/B Testing', icon: FlaskConical },
    { id: 'predictive', label: 'Predictive', icon: Brain },
    { id: 'smart-flow', label: 'Smart Flow', icon: Zap },
    { id: 'tracker', label: 'Tracker', icon: BarChart3 },
    { id: 'mobile', label: 'Mobile', icon: Activity },
    { id: 'responsive', label: 'Responsive', icon: CheckSquare }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Advanced Onboarding System
          </h1>
          <p className="text-muted-foreground">
            Comprehensive onboarding experience with analytics, monitoring, and AI-powered insights.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAdvancedFeatures(!showAdvancedFeatures)}
          >
            {showAdvancedFeatures ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
            {showAdvancedFeatures ? 'Hide Advanced' : 'Show Advanced'}
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-border">
        <nav className="flex space-x-8 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                activeTab === id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Basic Onboarding Components */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Welcome & Progress */}
              <div className="space-y-6">
                <Suspense fallback={<OnboardingCardSkeleton />}>
                  <OnboardingWelcome />
                </Suspense>
                
                <Suspense fallback={<OnboardingCardSkeleton />}>
                  <OnboardingProgress />
                </Suspense>
              </div>

              {/* Tours & Recommendations */}
              <div className="space-y-6">
                <Suspense fallback={<OnboardingCardSkeleton />}>
                  <OnboardingTours />
                </Suspense>
                
                <Suspense fallback={<OnboardingCardSkeleton />}>
                  <OnboardingRecommendations />
                </Suspense>
              </div>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <QuickActionCard
                    title="Explore Dashboard"
                    description="Take a tour of your main workspace"
                    href="/dashboard"
                    icon="📊"
                  />
                  <QuickActionCard
                    title="Update Profile"
                    description="Complete your profile information"
                    href="/profile"
                    icon="👤"
                  />
                  <QuickActionCard
                    title="Invite Team"
                    description="Bring your team members on board"
                    href="/team"
                    icon="👥"
                  />
                  <QuickActionCard
                    title="View Analytics"
                    description="Check your onboarding progress"
                    href="#"
                    icon="📈"
                    onClick={() => setActiveTab('analytics')}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'analytics' && (
          <Suspense fallback={<OnboardingCardSkeleton />}>
            <OnboardingAnalytics />
          </Suspense>
        )}

        {activeTab === 'monitoring' && (
          <Suspense fallback={<OnboardingCardSkeleton />}>
            <OnboardingMonitoring />
          </Suspense>
        )}

        {activeTab === 'checklist' && (
          <Suspense fallback={<OnboardingCardSkeleton />}>
            <InteractiveChecklist />
          </Suspense>
        )}

        {activeTab === 'ab-testing' && (
          <Suspense fallback={<OnboardingCardSkeleton />}>
            <ABTestingDashboard />
          </Suspense>
        )}

        {activeTab === 'predictive' && (
          <Suspense fallback={<OnboardingCardSkeleton />}>
            <PredictiveAnalyticsDashboard />
          </Suspense>
        )}

        {activeTab === 'smart-flow' && (
          <Suspense fallback={<OnboardingCardSkeleton />}>
            <SmartOnboardingFlow />
          </Suspense>
        )}

        {activeTab === 'tracker' && (
          <Suspense fallback={<OnboardingCardSkeleton />}>
            <OnboardingTracker />
          </Suspense>
        )}

        {activeTab === 'mobile' && (
          <Suspense fallback={<OnboardingCardSkeleton />}>
            <MobileOnboardingStep
              stepId="mobile-demo"
              title="Mobile Onboarding Demo"
              description="Experience mobile-optimized onboarding"
              content="This is a demonstration of mobile-optimized onboarding with touch gestures and responsive design."
              currentStep={1}
              totalSteps={3}
              isCompleted={false}
              onNext={() => {
                // Handle next step logic
                console.log('Next step');
              }}
              onPrevious={() => {
                // Handle previous step logic
                console.log('Previous step');
              }}
              onComplete={() => {
                // Handle completion logic
                console.log('Mobile step completed');
              }}
            />
          </Suspense>
        )}

        {activeTab === 'responsive' && (
          <Suspense fallback={<OnboardingCardSkeleton />}>
            <ResponsiveOnboardingLayout
              title="Responsive Onboarding Layout"
              description="Adaptive design for all devices"
              showDeviceInfo={true}
              showNetworkStatus={true}
            >
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Responsive Design Demo</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 dark:text-gray-400">
                      This layout automatically adapts to different screen sizes and devices,
                      providing an optimal experience on mobile, tablet, and desktop.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </ResponsiveOnboardingLayout>
          </Suspense>
        )}

        {/* Feature Status */}
        {showAdvancedFeatures && (
          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Feature Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FeatureStatusCard
                    title="Enhanced Analytics"
                    status="active"
                    description="Real-time insights and metrics"
                    icon="📊"
                  />
                  <FeatureStatusCard
                    title="Performance Optimization"
                    status="active"
                    description="Caching and lazy loading"
                    icon="⚡"
                  />
                  <FeatureStatusCard
                    title="Mobile-First Design"
                    status="active"
                    description="Touch gestures and responsive design"
                    icon="📱"
                  />
                  <FeatureStatusCard
                    title="Real-time Monitoring"
                    status="active"
                    description="Live monitoring and alerts"
                    icon="🔍"
                  />
                  <FeatureStatusCard
                    title="Smart Onboarding Flow"
                    status="active"
                    description="AI-powered personalized flow"
                    icon="🧠"
                  />
                  <FeatureStatusCard
                    title="Interactive Checklist"
                    status="active"
                    description="Gamified checklist with rewards"
                    icon="✅"
                  />
                  <FeatureStatusCard
                    title="A/B Testing Framework"
                    status="active"
                    description="Built-in experimentation"
                    icon="🧪"
                  />
                  <FeatureStatusCard
                    title="Advanced Tour System"
                    status="active"
                    description="Voice-over and animations"
                    icon="🎯"
                  />
                  <FeatureStatusCard
                    title="Onboarding Tracker"
                    status="active"
                    description="Detailed progress tracking"
                    icon="📊"
                  />
                  <FeatureStatusCard
                    title="Lazy Loading"
                    status="active"
                    description="Performance optimization"
                    icon="⚡"
                  />
                  <FeatureStatusCard
                    title="Mobile Optimization"
                    status="active"
                    description="Touch-friendly mobile experience"
                    icon="📱"
                  />
                  <FeatureStatusCard
                    title="Responsive Layout"
                    status="active"
                    description="Adaptive design for all devices"
                    icon="🖥️"
                  />
                  <FeatureStatusCard
                    title="Tour Overlay System"
                    status="active"
                    description="Interactive tour overlays"
                    icon="🎭"
                  />
                  <FeatureStatusCard
                    title="Tour Provider"
                    status="active"
                    description="Global tour state management"
                    icon="🎪"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
    </div>
  );
}

function OnboardingCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-muted rounded w-1/4 mb-4"></div>
          <div className="space-y-2">
            <div className="h-3 bg-muted rounded"></div>
            <div className="h-3 bg-muted rounded w-3/4"></div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickActionCard({ 
  title, 
  description, 
  href, 
  icon,
  onClick
}: { 
  title: string; 
  description: string; 
  href?: string; 
  icon: string;
  onClick?: () => void;
}) {
  const content = (
    <div className="flex items-start gap-3">
      <div className="text-2xl">{icon}</div>
      <div>
        <h3 className="font-medium text-gray-900 dark:text-gray-100">{title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{description}</p>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        onClick={onClick}
        className="block w-full p-4 border rounded-lg hover:shadow-md transition-shadow text-left"
      >
        {content}
      </button>
    );
  }

  return (
    <a
      href={href}
      className="block p-4 border rounded-lg hover:shadow-md transition-shadow"
    >
      {content}
    </a>
  );
}

function FeatureStatusCard({
  title,
  status,
  description,
  icon
}: {
  title: string;
  status: 'active' | 'inactive' | 'beta';
  description: string;
  icon: string;
}) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'inactive': return 'bg-muted text-muted-foreground';
      case 'beta': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="p-4 border border-border rounded-lg bg-card">
      <div className="flex items-start gap-3">
        <div className="text-2xl">{icon}</div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-medium text-foreground">{title}</h3>
            <Badge className={getStatusColor(status)}>
              {status}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
    </div>
  );
}
