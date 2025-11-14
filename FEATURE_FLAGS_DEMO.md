# 🚀 Feature Flags Demo - Step by Step

## Let's Create Your First Feature Flag!

### Step 1: Access Feature Flags
1. Log in as super admin (`superadmin@example.com`)
2. Go to `/admin/feature-flags`
3. You should see the Feature Flags dashboard

### Step 2: Create a Simple Feature Flag

**Example: "Welcome Message" Feature**

1. Click **"Create Feature Flag"**
2. Fill in the form:
   - **Name**: `welcome_message`
   - **Description**: "Show a welcome message to new users"
   - **Scope**: Global
   - **Enabled**: ✅ Yes
   - **Rollout**: 100% (all users see it)
3. Click **"Create Flag"**

### Step 3: Test the Feature Flag

Now let's create a simple component to test it:

```jsx
// components/WelcomeMessage.tsx
import { useFeatureFlag } from '@/hooks/useFeatureFlag';

export function WelcomeMessage() {
  const showWelcome = useFeatureFlag('welcome_message');
  
  if (!showWelcome) return null;
  
  return (
    <div className="bg-blue-100 p-4 rounded-lg mb-4">
      <h3>🎉 Welcome to our platform!</h3>
      <p>We're excited to have you here.</p>
    </div>
  );
}
```

### Step 4: Use in Your Dashboard

Add it to your dashboard:

```jsx
// app/dashboard/page.tsx
import { WelcomeMessage } from '@/components/WelcomeMessage';

export default function Dashboard() {
  return (
    <div>
      <WelcomeMessage />
      <h1>Dashboard</h1>
      {/* rest of your dashboard */}
    </div>
  );
}
```

### Step 5: Test the Toggle

1. **Enable the flag**: Go to Feature Flags → Find "welcome_message" → Toggle ON
2. **Check your dashboard**: You should see the welcome message
3. **Disable the flag**: Toggle OFF
4. **Refresh dashboard**: Message should disappear

## 🎯 Real-World Examples

### Example 1: New Button Design
```jsx
function ActionButton() {
  const useNewDesign = useFeatureFlag('new_button_design');
  
  return useNewDesign ? (
    <Button className="modern-button">Click Me</Button>
  ) : (
    <Button className="classic-button">Click Me</Button>
  );
}
```

### Example 2: A/B Testing
```jsx
function PricingPage() {
  const showNewPricing = useFeatureFlag('new_pricing_page');
  
  return showNewPricing ? (
    <NewPricingLayout />
  ) : (
    <OldPricingLayout />
  );
}
```

### Example 3: Gradual Rollout
```jsx
function NewFeature() {
  const showNewFeature = useFeatureFlag('new_feature');
  
  return (
    <div>
      <h2>Dashboard</h2>
      {showNewFeature && (
        <div className="new-feature-banner">
          <h3>✨ Try our new feature!</h3>
          <Button>Get Started</Button>
        </div>
      )}
    </div>
  );
}
```

## 🔧 Advanced Usage

### Rollout Percentage
- **10%**: Test with a small group
- **50%**: A/B testing
- **100%**: Full rollout

### Scopes
- **Global**: All users
- **Tenant**: Per organization
- **User**: Individual users

### Conditions
- **User Role**: Show for admins only
- **Subscription**: Premium features
- **Date**: After specific date

## 📊 Monitoring

The Feature Flags dashboard shows:
- **Total Flags**: How many flags exist
- **Enabled Flags**: How many are active
- **Usage Stats**: Which flags are being used
- **Performance**: Impact on your app

## 🚨 Emergency Procedures

### Quick Disable
1. Go to Feature Flags
2. Find the problematic flag
3. Toggle "Enabled" to OFF
4. Save - feature is immediately disabled!

### Rollback
1. Disable new feature flag
2. Re-enable previous version
3. Monitor system
4. Fix issues
5. Re-deploy

## 🎉 Best Practices

### ✅ Do's
- Use clear, descriptive names
- Test in development first
- Start with small rollouts
- Monitor performance
- Document your flags

### ❌ Don'ts
- Don't create too many flags
- Don't forget to clean up old flags
- Don't test in production without limits
- Don't use flags for business logic

## 🚀 Next Steps

1. **Create your first flag** (like the welcome message example)
2. **Test it in your app**
3. **Try different rollout percentages**
4. **Experiment with conditions**
5. **Monitor the results**

This gives you complete control over feature releases and helps you deliver better user experiences! 🎯
