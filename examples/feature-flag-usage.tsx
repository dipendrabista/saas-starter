/**
 * Feature Flag Usage Examples
 * 
 * This file shows practical examples of how to use feature flags in your application.
 */

import { useFeatureFlag } from '@/hooks/useFeatureFlag';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';

// Example 1: Simple UI Toggle
export function DashboardHeader() {
  const showNewDesign = useFeatureFlag('new_dashboard_design');
  
  return (
    <div className="header">
      {showNewDesign ? (
        <div className="modern-header">
          <h1>🚀 Modern Dashboard</h1>
          <p>Welcome to the new experience!</p>
        </div>
      ) : (
        <div className="classic-header">
          <h1>Dashboard</h1>
          <p>Welcome back!</p>
        </div>
      )}
    </div>
  );
}

// Example 2: Feature-based Components
export function UserProfile() {
  const showAdvancedSettings = useFeatureFlag('advanced_user_settings');
  const showBetaFeatures = useFeatureFlag('beta_features');
  
  return (
    <Card>
      <h2>Profile Settings</h2>
      
      {/* Always visible settings */}
      <div className="basic-settings">
        <input placeholder="Name" />
        <input placeholder="Email" />
      </div>
      
      {/* Conditionally visible advanced settings */}
      {showAdvancedSettings && (
        <div className="advanced-settings">
          <h3>Advanced Options</h3>
          <input placeholder="API Key" />
          <input placeholder="Webhook URL" />
        </div>
      )}
      
      {/* Beta features for testing */}
      {showBetaFeatures && (
        <div className="beta-features">
          <h3>🚧 Beta Features</h3>
          <Button>Try New AI Assistant</Button>
        </div>
      )}
    </Card>
  );
}

// Example 3: A/B Testing
export function CallToAction() {
  const showNewCTA = useFeatureFlag('new_cta_design');
  
  if (showNewCTA) {
    // Version B: New design
    return (
      <div className="cta-new">
        <h2>🎯 Ready to Get Started?</h2>
        <p>Join thousands of satisfied customers!</p>
        <Button className="cta-button-large">
          Start Free Trial
        </Button>
      </div>
    );
  } else {
    // Version A: Original design
    return (
      <div className="cta-original">
        <h2>Get Started Today</h2>
        <Button>Sign Up</Button>
      </div>
    );
  }
}

// Example 4: Gradual Rollout
export function NewFeature() {
  const showNewFeature = useFeatureFlag('new_feature_rollout');
  
  return (
    <div>
      <h2>Dashboard</h2>
      
      {/* Existing features */}
      <div className="existing-features">
        <Card>Analytics</Card>
        <Card>Reports</Card>
      </div>
      
      {/* New feature with gradual rollout */}
      {showNewFeature && (
        <div className="new-feature">
          <Card className="feature-highlight">
            <h3>✨ New: AI Insights</h3>
            <p>Get intelligent recommendations</p>
            <Button>Try AI Insights</Button>
          </Card>
        </div>
      )}
    </div>
  );
}

// Example 5: Emergency Kill Switch
export function PaymentForm() {
  const useNewPayment = useFeatureFlag('new_payment_system');
  
  return (
    <div className="payment-form">
      <h2>Payment</h2>
      
      {useNewPayment ? (
        <div className="new-payment">
          <h3>💳 Enhanced Payment</h3>
          <p>Faster, more secure checkout</p>
          <input placeholder="Card Number" />
          <input placeholder="Expiry" />
          <Button>Pay Securely</Button>
        </div>
      ) : (
        <div className="fallback-payment">
          <h3>Payment</h3>
          <input placeholder="Card Number" />
          <input placeholder="CVV" />
          <Button>Pay Now</Button>
        </div>
      )}
    </div>
  );
}

// Example 6: User-specific Features
export function UserDashboard() {
  const showPremiumFeatures = useFeatureFlag('premium_features');
  const showAdminTools = useFeatureFlag('admin_tools');
  
  return (
    <div className="user-dashboard">
      <h1>Your Dashboard</h1>
      
      {/* Basic features for all users */}
      <div className="basic-features">
        <Card>Recent Activity</Card>
        <Card>Quick Actions</Card>
      </div>
      
      {/* Premium features for paying users */}
      {showPremiumFeatures && (
        <div className="premium-features">
          <Card className="premium-card">
            <h3>⭐ Premium Analytics</h3>
            <p>Advanced insights and reports</p>
          </Card>
        </div>
      )}
      
      {/* Admin tools for administrators */}
      {showAdminTools && (
        <div className="admin-tools">
          <Card className="admin-card">
            <h3>🔧 Admin Tools</h3>
            <p>User management and system settings</p>
          </Card>
        </div>
      )}
    </div>
  );
}

// Example 7: API Integration
export async function fetchUserData(userId: string) {
  // Check if we should use the new API
  const useNewAPI = await checkFeatureFlag('new_user_api', { userId });
  
  if (useNewAPI) {
    // Use new, faster API
    return await fetch(`/api/v2/users/${userId}`);
  } else {
    // Use stable, existing API
    return await fetch(`/api/v1/users/${userId}`);
  }
}

// Example 8: Conditional Styling
export function ThemedComponent() {
  const useDarkTheme = useFeatureFlag('dark_theme');
  
  return (
    <div className={useDarkTheme ? 'dark-theme' : 'light-theme'}>
      <h2>Welcome</h2>
      <p>This component adapts to the theme setting</p>
    </div>
  );
}

// Example 9: Feature Announcements
export function FeatureAnnouncement() {
  const showAnnouncement = useFeatureFlag('feature_announcement');
  
  if (!showAnnouncement) return null;
  
  return (
    <div className="announcement-banner">
      <div className="announcement-content">
        <span>🎉 New Feature Available!</span>
        <p>Check out our improved dashboard</p>
        <Button size="sm">Learn More</Button>
      </div>
    </div>
  );
}

// Example 10: Performance Monitoring
export function PerformanceOptimizedComponent() {
  const useOptimizedVersion = useFeatureFlag('optimized_component');
  
  if (useOptimizedVersion) {
    // Lazy load heavy components
    return <LazyLoadedHeavyComponent />;
  } else {
    // Use standard component
    return <StandardComponent />;
  }
}

// Helper function for API routes
async function checkFeatureFlag(flagName: string, context: any) {
  // This would be implemented in your API routes
  // to check feature flags server-side
  const response = await fetch('/api/feature-flags/check', {
    method: 'POST',
    body: JSON.stringify({ flagName, context })
  });
  
  const result = await response.json();
  return result.enabled;
}
