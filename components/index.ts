/**
 * Main Export File for All UI Components
 *
 * This file provides easy access to all components
 * for importing into other projects.
 */

// Common Components
export { default as Avatar } from './common/Avatar';
export { default as Badge } from './common/Badge';
export { default as Button } from './common/Button';
export { default as Card } from './common/Card';
export { default as ColorPicker } from './common/ColorPicker';
export { default as DataTable } from './common/DataTable';
export { default as DropdownMenu } from './common/DropdownMenu';
export { default as ErrorBoundary } from './common/ErrorBoundary';
export { default as EnhancedErrorBoundary } from './common/EnhancedErrorBoundary';
export { default as EnhancedLoading } from './common/EnhancedLoading';
export { default as EnhancedSEO } from './common/EnhancedSEO';
export { default as FileUpload } from './common/FileUpload';
export { default as Input } from './common/Input';
export { default as Label } from './common/Label';
export { default as Loading } from './common/Loading';
export { default as Modal } from './common/Modal';
export { default as NotificationCenter } from './common/NotificationCenter';
export { default as PerformanceMonitor } from './common/PerformanceMonitor';
export { default as Search } from './common/Search';
export { default as ThemeToggle } from './common/ThemeToggle';
export { default as Toast } from './common/Toast';
export { default as Toaster } from './common/Toaster';
export { default as Typography } from './common/Typography';

// New Quick Win Components
export { KeyboardShortcutsModal } from './common/KeyboardShortcutsModal';
export { BulkActions, BulkSelectCheckbox, useBulkSelection, commonBulkActions } from './common/BulkActions';
export { 
  Skeleton,
  CardSkeleton,
  TableSkeleton,
  ListSkeleton,
  DashboardSkeleton,
  ProfileSkeleton,
  SettingsSkeleton,
  TextSkeleton,
  AvatarSkeleton,
  ButtonSkeleton,
  ImageSkeleton,
  GridSkeleton,
} from './common/Skeleton';
export { EmptyState, EmptyStates, TableEmptyState, ConditionalEmptyState } from './common/EmptyState';

// Typography Components
export { H1, H2, H3, H4, H5, H6, P, Span, Small } from './common/Typography';

// Auth Components
export { default as AuthProvider } from './auth/AuthProvider';
export { default as PermissionManagement } from './auth/PermissionManagement';
export { default as ProjectConfiguration } from './auth/ProjectConfiguration';
export { default as RoleManagement } from './auth/RoleManagement';
export { default as SubdomainRedirect } from './auth/SubdomainRedirect';
export { default as UserManagement } from './auth/UserManagement';

// Dashboard Components
export { default as AdminDashboard } from './dashboard/AdminDashboard';
export { default as EnhancedDashboard } from './dashboard/EnhancedDashboard';
export { default as EnhancedRevenueChart } from './dashboard/EnhancedRevenueChart';
export { default as MemberDashboard } from './dashboard/MemberDashboard';
export { default as PerformanceDashboard } from './dashboard/PerformanceDashboard';

// Layout Components
export { default as Footer } from './layout/Footer';
export { default as Header } from './layout/Header';
export { default as OrganizationSwitcher } from './layout/OrganizationSwitcher';
export { default as Sidebar } from './layout/Sidebar';

// Organization Components
export { default as OrganizationContext } from './organization/OrganizationContext';

// Section Components
export { default as EnhancedFeatures } from './sections/EnhancedFeatures';
export { default as EnhancedPricingTable } from './sections/EnhancedPricingTable';
export { default as EnhancedTestimonials } from './sections/EnhancedTestimonials';
export { default as Features } from './sections/Features';
export { default as Hero } from './sections/Hero';

// Stripe Components
export { default as EnhancedPlanSwitcher } from './stripe/EnhancedPlanSwitcher';
export { default as EnhancedStripeButton } from './stripe/EnhancedStripeButton';
export { default as PaymentMethodManager } from './stripe/PaymentMethodManager';
export { default as PlanCard } from './stripe/PlanCard';
export { default as PlanSwitcher } from './stripe/PlanSwitcher';
export { default as StripeButton } from './stripe/StripeButton';

// Subscription Components
export { default as SubscriptionManager } from './subscription/SubscriptionManager';

// Audit Components
export { default as AuditDashboard } from './audit/AuditDashboard';

// Providers
export { default as Providers } from './providers/Providers';

/**
 * Quick Import Examples:
 *
 * import { Button, Card, Input, Modal } from '@your-org/ui-components';
 * import { AuthProvider, useAuth } from '@your-org/ui-components';
 * import { StripeButton, PlanCard } from '@your-org/ui-components';
 * import { AdminDashboard, AuditDashboard } from '@your-org/ui-components';
 */
