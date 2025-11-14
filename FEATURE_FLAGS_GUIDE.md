# Feature Flags Guide

## 🎯 What are Feature Flags?

Feature flags (also called feature toggles) allow you to turn features on/off without deploying new code. This enables:
- **Gradual rollouts** - Release features to a small percentage of users first
- **A/B testing** - Test different versions of features
- **Emergency switches** - Quickly disable features if issues arise
- **User-specific features** - Enable features for specific users or groups

## 🚀 How to Use Feature Flags

### 1. **Creating a Feature Flag**

Go to `/admin/feature-flags` and click "Create Feature Flag":

**Example: New Dashboard Design**
- **Name**: `new_dashboard_design`
- **Description**: "Modern dashboard with improved UX"
- **Scope**: Global (affects all users)
- **Enabled**: ✅ Yes
- **Rollout**: 50% (half of users will see it)

### 2. **Types of Feature Flags**

#### **Global Flags** (All Users)
```javascript
// Example: Enable new payment system
if (featureFlagEnabled('new_payment_system')) {
  // Show new payment UI
  renderNewPaymentForm();
} else {
  // Show old payment UI
  renderOldPaymentForm();
}
```

#### **Tenant-Specific Flags** (Per Organization)
```javascript
// Example: Premium features for specific tenants
if (featureFlagEnabled('advanced_analytics', { tenantId: 'premium-tenant' })) {
  // Show advanced analytics dashboard
  renderAdvancedAnalytics();
}
```

#### **User-Specific Flags** (Individual Users)
```javascript
// Example: Beta features for specific users
if (featureFlagEnabled('beta_chat_feature', { userId: 'beta-tester-123' })) {
  // Show new chat interface
  renderBetaChat();
}
```

### 3. **Real-World Examples**

#### **Example 1: Gradual Feature Rollout**
```
Feature: "AI-Powered Search"
- Week 1: 10% of users
- Week 2: 25% of users  
- Week 3: 50% of users
- Week 4: 100% of users
```

#### **Example 2: A/B Testing**
```
Feature: "New Landing Page"
- Version A: 50% of users (current design)
- Version B: 50% of users (new design)
- Measure: Conversion rates, user engagement
```

#### **Example 3: Emergency Kill Switch**
```
Feature: "Real-time Notifications"
- Normal: Enabled for all users
- Emergency: Disabled globally if server issues
- Recovery: Re-enabled when issues resolved
```

#### **Example 4: Premium Features**
```
Feature: "Advanced Reporting"
- Free users: Disabled
- Premium users: Enabled
- Enterprise users: Enabled with extra features
```

### 4. **Implementation in Code**

#### **React Component Example**
```jsx
import { useFeatureFlag } from '@/hooks/useFeatureFlag';

function Dashboard() {
  const showNewDesign = useFeatureFlag('new_dashboard_design');
  const showAnalytics = useFeatureFlag('advanced_analytics');
  
  return (
    <div>
      {showNewDesign ? (
        <NewDashboardLayout />
      ) : (
        <OldDashboardLayout />
      )}
      
      {showAnalytics && <AdvancedAnalytics />}
    </div>
  );
}
```

#### **API Route Example**
```javascript
// app/api/notifications/route.ts
import { checkFeatureFlag } from '@/lib/feature-flags';

export async function POST(request) {
  const { userId, tenantId } = await request.json();
  
  // Check if real-time notifications are enabled
  const realTimeEnabled = await checkFeatureFlag('real_time_notifications', {
    userId,
    tenantId
  });
  
  if (realTimeEnabled) {
    // Send real-time notification
    await sendRealTimeNotification(userId);
  } else {
    // Send email notification
    await sendEmailNotification(userId);
  }
}
```

### 5. **Advanced Conditions**

#### **User Role Conditions**
```javascript
// Only show for admin users
if (featureFlagEnabled('admin_tools', { 
  userRole: 'admin',
  tenantId: user.tenantId 
})) {
  renderAdminTools();
}
```

#### **Subscription-based Conditions**
```javascript
// Only for premium subscribers
if (featureFlagEnabled('premium_features', {
  tenantSubscription: 'premium',
  tenantId: user.tenantId
})) {
  renderPremiumFeatures();
}
```

#### **Date-based Conditions**
```javascript
// Only after a specific date
if (featureFlagEnabled('holiday_features', {
  userCreatedAfter: new Date('2024-01-01')
})) {
  renderHolidayFeatures();
}
```

### 6. **Common Use Cases**

#### **🎨 UI/UX Improvements**
- New button designs
- Updated color schemes
- Improved navigation
- Mobile responsiveness

#### **🔧 New Features**
- Chat functionality
- File uploads
- Real-time updates
- Advanced search

#### **📊 Analytics & Monitoring**
- User behavior tracking
- Performance metrics
- Error reporting
- Usage statistics

#### **🔒 Security Features**
- Two-factor authentication
- Advanced permissions
- Audit logging
- Data encryption

### 7. **Best Practices**

#### **✅ Do's**
- Use descriptive names: `new_payment_flow` not `feature_123`
- Test flags in development first
- Monitor performance impact
- Document flag purposes
- Clean up unused flags

#### **❌ Don'ts**
- Don't create too many flags
- Don't use flags for business logic
- Don't forget to remove old flags
- Don't test in production without limits

### 8. **Monitoring & Analytics**

The Feature Flags system provides:
- **Usage Statistics**: How many users see each flag
- **Performance Metrics**: Impact on page load times
- **Error Rates**: Issues caused by new features
- **User Feedback**: Direct feedback on new features

### 9. **Emergency Procedures**

#### **Quick Disable**
1. Go to `/admin/feature-flags`
2. Find the problematic flag
3. Toggle "Enabled" to OFF
4. Save changes
5. Feature is immediately disabled

#### **Rollback Plan**
1. Disable new feature flag
2. Re-enable previous version flag
3. Monitor system stability
4. Investigate issues
5. Fix and re-deploy

## 🎉 Getting Started

1. **Create your first flag**: Go to `/admin/feature-flags`
2. **Choose a simple feature**: Like a new button or message
3. **Start with 10% rollout**: Test with a small group
4. **Monitor results**: Check analytics and user feedback
5. **Gradually increase**: Move to 50%, then 100%
6. **Clean up**: Remove flags when features are stable

This system gives you complete control over feature releases and helps you deliver better user experiences!