/**
 * Layout Demo Page
 * 
 * Interactive layout playground
 */

'use client';

import React, { useState, useEffect } from 'react';
import { LayoutProvider, useLayout } from '@/context/LayoutProvider';
import { 
  LayoutRenderer, 
  LayoutSelector, 
  ColorSchemeSwitcher,
  LayoutExporter,
  LayoutPresets,
  LayoutThumbnails,
  ResponsivePreview,
  KeyboardShortcuts,
  LayoutHistory,
  AdvancedControls,
  PerformanceMetrics,
  LayoutComparison,
  CustomCSSEditor,
  AccessibilityChecker,
  LayoutFavorites,
  LayoutCodeGenerator,
  ConfigImporter,
  QuickActions,
} from '@/components/layout';
import { LayoutControls as ProfileNotificationControls } from '@/components/layout/LayoutControls';
import { ThemeSwitcher } from '@/components/layout';
import { LayoutVariant } from '@/config/layout.config';
import {
  Layout,
  Settings,
  Home,
  FileText,
  Eye,
  BarChart3,
  Users,
  Mail,
  Calendar,
  CreditCard,
  Bell,
  Folder,
  FolderOpen,
  Database,
  Server,
  Cloud,
  Shield,
  UserCog,
  HelpCircle,
  Package,
  ShoppingCart,
  TrendingUp,
  PieChart,
  LineChart,
  BarChart,
  DollarSign,
  Sparkles,
  Activity,
  Download,
  Filter,
  RefreshCw,
  Target,
  Zap,
  Globe,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Award,
  Clock,
  MousePointerClick,
  AlertCircle,
  X,
} from 'lucide-react';
import { Card } from '@/components/common/Card';
import { cn } from '@/lib/utils';

const sidebarItems = [
  { id: '1', label: 'Dashboard', icon: <Home className="h-4 w-4" />, href: '#', active: true },
  { 
    id: '2', 
    label: 'Analytics', 
    icon: <BarChart3 className="h-4 w-4" />, 
    href: '#',
    children: [
      { id: '2-1', label: 'Overview', icon: <TrendingUp className="h-4 w-4" />, href: '#' },
      { id: '2-2', label: 'Reports', icon: <FileText className="h-4 w-4" />, href: '#' },
      { id: '2-3', label: 'Charts', icon: <PieChart className="h-4 w-4" />, href: '#', children: [
        { id: '2-3-1', label: 'Bar Charts', icon: <BarChart className="h-4 w-4" />, href: '#' },
        { id: '2-3-2', label: 'Line Charts', icon: <LineChart className="h-4 w-4" />, href: '#' },
        { id: '2-3-3', label: 'Pie Charts', icon: <PieChart className="h-4 w-4" />, href: '#' },
      ]},
    ]
  },
  { 
    id: '3', 
    label: 'Users', 
    icon: <Users className="h-4 w-4" />, 
    href: '#',
    children: [
      { id: '3-1', label: 'All Users', icon: <Users className="h-4 w-4" />, href: '#' },
      { id: '3-2', label: 'User Roles', icon: <UserCog className="h-4 w-4" />, href: '#' },
      { id: '3-3', label: 'Permissions', icon: <Shield className="h-4 w-4" />, href: '#' },
    ]
  },
  { 
    id: '4', 
    label: 'Documents', 
    icon: <FileText className="h-4 w-4" />, 
    href: '#',
    children: [
      { id: '4-1', label: 'My Documents', icon: <Folder className="h-4 w-4" />, href: '#' },
      { id: '4-2', label: 'Shared', icon: <FolderOpen className="h-4 w-4" />, href: '#' },
      { id: '4-3', label: 'Recent', icon: <FileText className="h-4 w-4" />, href: '#' },
      { id: '4-4', label: 'Archived', icon: <Database className="h-4 w-4" />, href: '#' },
    ]
  },
  { id: '5', label: 'Messages', icon: <Mail className="h-4 w-4" />, href: '#', badge: 3 },
  { id: '6', label: 'Calendar', icon: <Calendar className="h-4 w-4" />, href: '#' },
  { 
    id: '7', 
    label: 'Billing', 
    icon: <CreditCard className="h-4 w-4" />, 
    href: '#',
    children: [
      { id: '7-1', label: 'Invoices', icon: <FileText className="h-4 w-4" />, href: '#' },
      { id: '7-2', label: 'Payments', icon: <CreditCard className="h-4 w-4" />, href: '#' },
      { id: '7-3', label: 'Plans', icon: <Package className="h-4 w-4" />, href: '#' },
      { id: '7-4', label: 'Orders', icon: <ShoppingCart className="h-4 w-4" />, href: '#' },
    ]
  },
  { id: '8', label: 'Notifications', icon: <Bell className="h-4 w-4" />, href: '#', badge: 12 },
  { 
    id: '9', 
    label: 'Settings', 
    icon: <Settings className="h-4 w-4" />, 
    href: '#',
    children: [
      { id: '9-1', label: 'General', icon: <Settings className="h-4 w-4" />, href: '#' },
      { id: '9-2', label: 'Security', icon: <Shield className="h-4 w-4" />, href: '#' },
      { id: '9-3', label: 'Integrations', icon: <Cloud className="h-4 w-4" />, href: '#' },
      { id: '9-4', label: 'Server', icon: <Server className="h-4 w-4" />, href: '#' },
    ]
  },
];

const navItems = [
  { label: 'Home', href: '#' },
  { label: 'Products', href: '#' },
  { label: 'Features', href: '#' },
  { label: 'Pricing', href: '#' },
  { label: 'About', href: '#' },
];

// Real-world example data
const exampleProjects = [
  {
    id: '1',
    title: 'E-Commerce Platform',
    description: 'Full-stack e-commerce solution with payment integration, inventory management, and admin dashboard.',
    tags: ['React', 'Next.js', 'TypeScript', 'Stripe'],
    links: {
      live: 'https://example.com',
      github: 'https://github.com/example',
    },
  },
  {
    id: '2',
    title: 'Task Management App',
    description: 'Collaborative task management application with real-time updates and team collaboration features.',
    tags: ['Vue.js', 'Firebase', 'TailwindCSS'],
    links: {
      live: 'https://example.com',
      github: 'https://github.com/example',
    },
  },
  {
    id: '3',
    title: 'Analytics Dashboard',
    description: 'Real-time analytics dashboard with data visualization, reporting, and custom metrics.',
    tags: ['React', 'D3.js', 'Node.js', 'MongoDB'],
    links: {
      live: 'https://example.com',
      code: 'https://example.com',
    },
  },
  {
    id: '4',
    title: 'Social Media Platform',
    description: 'Social networking platform with feed, messaging, stories, and content sharing features.',
    tags: ['React', 'GraphQL', 'PostgreSQL'],
    links: {
      live: 'https://example.com',
    },
  },
  {
    id: '5',
    title: 'Learning Management System',
    description: 'Online learning platform with courses, quizzes, progress tracking, and certificates.',
    tags: ['Next.js', 'Prisma', 'Stripe'],
    links: {
      live: 'https://example.com',
      github: 'https://github.com/example',
    },
  },
  {
    id: '6',
    title: 'SaaS Admin Panel',
    description: 'Comprehensive admin panel for SaaS applications with user management and analytics.',
    tags: ['React', 'TypeScript', 'shadcn/ui'],
    links: {
      live: 'https://example.com',
      github: 'https://github.com/example',
    },
  },
];

const exampleTimelineItems = [
  {
    id: '1',
    title: 'Project Launch',
    date: 'January 15, 2024',
    content: 'Successfully launched the new SaaS platform with 1,000+ early adopters signing up in the first week.',
  },
  {
    id: '2',
    title: 'Feature Release',
    date: 'February 20, 2024',
    content: 'Released advanced analytics dashboard with real-time data visualization and custom reporting features.',
  },
  {
    id: '3',
    title: 'Integration Update',
    date: 'March 10, 2024',
    content: 'Added integrations with Stripe, Slack, and Zapier to enhance workflow automation capabilities.',
  },
  {
    id: '4',
    title: 'Mobile App Release',
    date: 'April 5, 2024',
    content: 'Launched native mobile applications for iOS and Android platforms with offline support.',
  },
  {
    id: '5',
    title: 'Milestone Achievement',
    date: 'May 1, 2024',
    content: 'Reached 10,000 active users milestone and secured Series A funding of $2M.',
  },
];

const exampleGalleryItems = [
  { id: '1', title: 'Dashboard Screenshot', content: <div>Main dashboard interface showing key metrics and analytics</div> },
  { id: '2', title: 'Analytics View', content: <div>Real-time analytics with interactive charts and data visualization</div> },
  { id: '3', title: 'User Management', content: <div>User administration panel with role management and permissions</div> },
  { id: '4', title: 'Settings Panel', content: <div>Application settings and configuration options</div> },
  { id: '5', title: 'Reports Dashboard', content: <div>Generated reports and data exports functionality</div> },
  { id: '6', title: 'Mobile View', content: <div>Responsive mobile interface design</div> },
];

const exampleSlides = [
  {
    id: '1',
    title: 'Welcome to Our Platform',
    content: (
      <div className="text-center space-y-4">
        <p className="text-2xl text-gray-600 dark:text-gray-400">
          Building the future of SaaS applications
        </p>
        <div className="flex justify-center space-x-4 mt-8">
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600">50K+</div>
            <div className="text-sm text-gray-500">Active Users</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-green-600">99.9%</div>
            <div className="text-sm text-gray-500">Uptime</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-purple-600">150+</div>
            <div className="text-sm text-gray-500">Countries</div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: '2',
    title: 'Key Features',
    content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h3 className="font-bold text-lg mb-2">Real-time Analytics</h3>
          <p>Track your metrics with live data updates and insights</p>
        </div>
        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <h3 className="font-bold text-lg mb-2">Secure & Scalable</h3>
          <p>Enterprise-grade security with unlimited scalability</p>
        </div>
        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
          <h3 className="font-bold text-lg mb-2">Easy Integration</h3>
          <p>Connect with 100+ popular tools and services</p>
        </div>
        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
          <h3 className="font-bold text-lg mb-2">24/7 Support</h3>
          <p>Round-the-clock customer support when you need it</p>
        </div>
      </div>
    ),
  },
  {
    id: '3',
    title: 'Pricing Plans',
    content: (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { name: 'Starter', price: '$29', features: ['5 Users', '10GB Storage', 'Basic Support'] },
          { name: 'Professional', price: '$99', features: ['25 Users', '100GB Storage', 'Priority Support'] },
          { name: 'Enterprise', price: 'Custom', features: ['Unlimited Users', 'Unlimited Storage', 'Dedicated Support'] },
        ].map((plan) => (
          <div key={plan.name} className="p-6 border-2 border-gray-200 dark:border-gray-700 rounded-lg">
            <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
            <div className="text-3xl font-bold mb-4">{plan.price}<span className="text-sm font-normal">/mo</span></div>
            <ul className="space-y-2">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    ),
  },
];

// Workspace tabs (after DemoContent is defined)
const getWorkspaceTabs = () => [
  {
    id: 'overview',
    label: 'Overview',
    icon: <Home className="h-4 w-4" />,
    content: (
      <div className="p-4 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: 'Revenue', value: '$45.2K', icon: <DollarSign className="h-5 w-5" />, color: 'blue' },
            { title: 'Users', value: '1,234', icon: <Users className="h-5 w-5" />, color: 'green' },
            { title: 'Growth', value: '+18%', icon: <TrendingUp className="h-5 w-5" />, color: 'purple' },
          ].map((stat, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center space-x-3">
                <div className={cn(
                  "p-2 rounded-lg",
                  stat.color === 'blue' && "bg-blue-100 dark:bg-blue-900/30",
                  stat.color === 'green' && "bg-green-100 dark:bg-green-900/30",
                  stat.color === 'purple' && "bg-purple-100 dark:bg-purple-900/30"
                )}>
                  <div className={cn(
                    stat.color === 'blue' && "text-blue-600 dark:text-blue-400",
                    stat.color === 'green' && "text-green-600 dark:text-green-400",
                    stat.color === 'purple' && "text-purple-600 dark:text-purple-400"
                  )}>{stat.icon}</div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{stat.title}</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: <FileText className="h-4 w-4" />,
    content: (
      <div className="p-4 space-y-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Active Projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { name: 'Website Redesign', status: 'In Progress', progress: 65 },
            { name: 'Mobile App', status: 'Planning', progress: 20 },
            { name: 'API Integration', status: 'In Progress', progress: 85 },
            { name: 'Marketing Campaign', status: 'Completed', progress: 100 },
          ].map((project, i) => (
            <Card key={i} className="p-4">
              <h3 className="font-semibold mb-2 text-gray-900 dark:text-gray-100">{project.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{project.status}</p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full" style={{ width: `${project.progress}%` }}></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'team',
    label: 'Team',
    icon: <Users className="h-4 w-4" />,
    content: (
      <div className="p-4 space-y-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Team Members</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'John Doe', role: 'Developer', avatar: 'JD' },
            { name: 'Jane Smith', role: 'Designer', avatar: 'JS' },
            { name: 'Mike Johnson', role: 'Manager', avatar: 'MJ' },
            { name: 'Sarah Wilson', role: 'Developer', avatar: 'SW' },
            { name: 'Tom Brown', role: 'Designer', avatar: 'TB' },
            { name: 'Emily Davis', role: 'Marketing', avatar: 'ED' },
          ].map((member, i) => (
            <Card key={i} className="p-4 text-center">
              <div className="h-16 w-16 rounded-full bg-blue-500 mx-auto mb-3 flex items-center justify-center text-white text-lg font-bold">
                {member.avatar}
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{member.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{member.role}</p>
            </Card>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings className="h-4 w-4" />,
    content: (
      <div className="p-4 space-y-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Settings</h2>
        <div className="space-y-4">
          {[
            { label: 'General Settings', description: 'Basic application settings', icon: <Settings className="h-5 w-5" /> },
            { label: 'Security', description: 'Security and privacy settings', icon: <Shield className="h-5 w-5" /> },
            { label: 'Notifications', description: 'Manage notification preferences', icon: <Bell className="h-5 w-5" /> },
            { label: 'Integrations', description: 'Connect third-party services', icon: <Cloud className="h-5 w-5" /> },
          ].map((setting, i) => (
            <Card key={i} className="p-4 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                  <div className="text-gray-600 dark:text-gray-400">{setting.icon}</div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">{setting.label}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{setting.description}</p>
                </div>
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Card>
          ))}
        </div>
      </div>
    ),
  },
];

const LayoutControls = () => {
  const { config, setVariant, toggleSidebar, toggleSidebarMini, toggleFooter, updateConfig } = useLayout();
  const [showControls, setShowControls] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const variants: LayoutVariant[] = [
    'classic',
    'minimal',
    'horizontal',
    'compact',
    'split',
    'centered',
    'dashboard',
    'dashboard-pro',
    'workspace',
    'kanban',
    'table',
    'three-column',
    'command-palette',
    'document',
    'chat',
    'calendar',
    'ai',
    'admin-panel',
    'crm',
    'analytics-dashboard',
    'file-manager',
    'saas-landing',
    'company-portfolio',
    'settings-center',
    'data-grid',
  ];

  const variantLabels: Record<LayoutVariant, string> = {
    'classic': 'Classic Layout',
    'minimal': 'Minimal Layout',
    'horizontal': 'Horizontal Layout',
    'compact': 'Compact Layout',
    'split': 'Split Layout',
    'centered': 'Centered Layout',
    'dashboard': 'Dashboard Layout',
    'dashboard-pro': 'Dashboard Pro Layout',
    'workspace': 'Workspace Layout',
    'kanban': 'Kanban Layout',
    'table': 'Table Layout',
    'three-column': 'Three Column Layout',
    'command-palette': 'Command Palette Layout',
    'document': 'Document Layout',
    'chat': 'Chat Layout',
    'calendar': 'Calendar Layout',
    'ai': 'AI Assistant Layout',
    'admin-panel': 'Admin Panel Layout',
    'crm': 'CRM Dashboard Layout',
    'analytics-dashboard': 'Analytics Dashboard Layout',
    'file-manager': 'File Manager Layout',
    'saas-landing': 'SaaS Landing Page Layout',
    'company-portfolio': 'Company Portfolio & Profile',
    'settings-center': 'Settings Center Layout',
    'data-grid': 'Data Grid Layout',
  };

  return (
    <div className="fixed bottom-4 right-4 z-30">
      <button
        onClick={() => setShowControls(!showControls)}
        className="p-4 bg-blue-500 text-white rounded-full shadow-lg hover:bg-blue-600 transition-colors"
      >
        <Settings className="h-5 w-5" />
      </button>

      {showControls && (
        <div className={cn(
          'absolute bottom-16 right-0 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-xl p-3 sm:p-4 max-h-[80vh] overflow-y-auto',
          isMobile ? 'w-[calc(100vw-2rem)] max-w-[320px]' : 'w-80'
        )}>
          <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-gray-900 dark:text-gray-100">
            Layout Controls
          </h3>

          <div className="space-y-3 sm:space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Layout Variant
              </label>
              <select
                value={config.variant}
                onChange={(e) => setVariant(e.target.value as LayoutVariant)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {variants.map((variant) => (
                  <option key={variant} value={variant}>
                    {variantLabels[variant]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Theme
              </label>
              <ThemeSwitcher variant="button" size="sm" />
            </div>

            <ProfileNotificationControls />

            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={config.sidebar.enabled}
                  onChange={(e) =>
                    updateConfig({
                      sidebar: { ...config.sidebar, enabled: e.target.checked },
                    })
                  }
                  className="rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Enable Sidebar</span>
              </label>

              {config.sidebar.enabled && (
                <>
                  <label className="flex items-center space-x-2 ml-6">
                    <input
                      type="checkbox"
                      checked={config.sidebar.collapsed}
                      onChange={() => toggleSidebar()}
                      className="rounded"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Collapsed</span>
                  </label>
                  <label className="flex items-center space-x-2 ml-6">
                    <input
                      type="checkbox"
                      checked={config.sidebar.mini}
                      onChange={() => toggleSidebarMini()}
                      className="rounded"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Mini Mode</span>
                  </label>
                </>
              )}

              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={config.footer.enabled}
                  onChange={() => toggleFooter()}
                  className="rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Enable Footer</span>
              </label>

              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={config.header.sticky}
                  onChange={(e) =>
                    updateConfig({
                      header: { ...config.header, sticky: e.target.checked },
                    })
                  }
                  className="rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Sticky Header</span>
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Classic Layout - General Dashboard Content
const ClassicContent = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">$124,563</p>
              <p className="text-xs text-green-600 mt-1">+12.5% from last month</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <CreditCard className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Active Users</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">8,942</p>
              <p className="text-xs text-green-600 mt-1">+8.2% from last month</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Users className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Orders</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">1,423</p>
              <p className="text-xs text-orange-600 mt-1">+5.1% from last month</p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <FileText className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Conversion Rate</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">3.24%</p>
              <p className="text-xs text-purple-600 mt-1">+2.4% from last month</p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <BarChart3 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </Card>
      </div>
      <Card className="p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold mb-4 flex items-center">
          <Bell className="h-5 w-5 mr-2" />
          Recent Activity
        </h3>
        <div className="space-y-3">
          {[
            { user: 'John Doe', action: 'created a new project', time: '2 minutes ago' },
            { user: 'Jane Smith', action: 'updated user permissions', time: '15 minutes ago' },
            { user: 'Mike Johnson', action: 'completed payment setup', time: '1 hour ago' },
            { user: 'Sarah Wilson', action: 'uploaded new document', time: '2 hours ago' },
          ].map((activity, i) => (
            <div key={i} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                {activity.user[0]}
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900 dark:text-gray-100">
                  <span className="font-medium">{activity.user}</span> {activity.action}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { title: 'Create Project', icon: <FileText className="h-5 w-5" />, color: 'blue' },
          { title: 'Add User', icon: <Users className="h-5 w-5" />, color: 'green' },
          { title: 'View Reports', icon: <BarChart3 className="h-5 w-5" />, color: 'purple' },
          { title: 'Send Message', icon: <Mail className="h-5 w-5" />, color: 'orange' },
          { title: 'Schedule Meeting', icon: <Calendar className="h-5 w-5" />, color: 'pink' },
          { title: 'Settings', icon: <Settings className="h-5 w-5" />, color: 'gray' },
        ].map((action, i) => (
          <Card key={i} className="p-4 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center space-x-3">
              <div className={`p-2 bg-${action.color}-100 dark:bg-${action.color}-900/30 rounded-lg`}>
                <div className={`text-${action.color}-600 dark:text-${action.color}-400`}>
                  {action.icon}
                </div>
              </div>
              <span className="font-medium text-gray-900 dark:text-gray-100">{action.title}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Minimal Layout - Clean Simple Content
const MinimalContent = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Welcome Back</h1>
        <p className="text-gray-600 dark:text-gray-400">Your workspace is ready</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Active Projects', value: '12', subtitle: '3 completed this week' },
          { title: 'Team Members', value: '24', subtitle: '8 online now' },
          { title: 'Tasks Completed', value: '156', subtitle: '+12 this week' },
        ].map((stat, i) => (
          <Card key={i} className="p-6 text-center">
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">{stat.value}</p>
            <p className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">{stat.title}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.subtitle}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Horizontal Layout - Navigation Focused
const HorizontalContent = () => {
  return (
    <div className="space-y-6">
      <div className="text-center py-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Navigate using the menu above</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
          <div className="space-y-3">
            {[
              { label: 'Total Sales', value: '$45,230' },
              { label: 'New Customers', value: '342' },
              { label: 'Active Orders', value: '128' },
            ].map((stat, i) => (
              <div key={i} className="flex justify-between p-2">
                <span className="text-gray-600 dark:text-gray-400">{stat.label}</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">{stat.value}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Updates</h3>
          <div className="space-y-2">
            {['New feature released', 'System update completed', 'Monthly report generated'].map((update, i) => (
              <p key={i} className="text-sm text-gray-600 dark:text-gray-400">• {update}</p>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Compact Layout - Dense Information
const CompactContent = () => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Sales', value: '$12.4K' },
          { label: 'Users', value: '1,234' },
          { label: 'Orders', value: '89' },
          { label: 'Growth', value: '+18%' },
        ].map((item, i) => (
          <Card key={i} className="p-3">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{item.label}</p>
            <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{item.value}</p>
          </Card>
        ))}
      </div>
      <Card className="p-4">
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded text-sm">
              <span className="text-gray-900 dark:text-gray-100">Item {i + 1}</span>
              <span className="text-gray-500 dark:text-gray-400">${(Math.random() * 100 + 10).toFixed(0)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// Split Layout - Left Panel Helper Content
const SplitLeftContent = () => {
  return (
    <div className="space-y-4">
      <h3 className="font-bold text-lg">Quick Actions</h3>
      <div className="space-y-2">
        {['New Project', 'Add Team Member', 'Create Report', 'View Analytics'].map((action, i) => (
          <button key={i} className="w-full text-left p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
            {action}
          </button>
        ))}
      </div>
    </div>
  );
};

// Centered Layout - Focused Content
const CenteredContent = () => {
  return (
    <div className="max-w-3xl mx-auto space-y-8 text-center">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">Welcome</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">Get started with your work</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Analytics', description: 'View insights' },
          { title: 'Projects', description: 'Manage tasks' },
          { title: 'Team', description: 'Collaborate' },
        ].map((card, i) => (
          <Card key={i} className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{card.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{card.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Dashboard Layout - Analytics Focus
const DashboardContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Performance Metrics</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Last 30 days overview</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
          Export
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Revenue', value: '$89.2K', change: '+18%', icon: <DollarSign className="h-5 w-5" /> },
          { label: 'Growth', value: '+24%', change: '+5%', icon: <TrendingUp className="h-5 w-5" /> },
          { label: 'Users', value: '12.4K', change: '+8%', icon: <Users className="h-5 w-5" /> },
        ].map((metric, i) => (
          <Card key={i} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-600 dark:text-gray-400">{metric.label}</p>
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-blue-600 dark:text-blue-400">{metric.icon}</div>
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">{metric.value}</p>
            <p className="text-xs text-green-600 dark:text-green-400">{metric.change} from last month</p>
          </Card>
        ))}
      </div>
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Revenue Chart</h3>
        <div className="h-64 bg-gray-50 dark:bg-gray-800 rounded-lg flex items-end justify-around p-4">
          {[40, 60, 45, 80, 65, 90, 75, 95].map((height, i) => (
            <div key={i} className="flex-1 mx-1">
              <div 
                className="bg-blue-500 dark:bg-blue-600 rounded-t-lg"
                style={{ height: `${height}%` }}
              ></div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// Dashboard Pro - Advanced Analytics with Rich Features
const DashboardProContent = () => {
  const [refreshKey, setRefreshKey] = useState(0);
  
  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Analytics Dashboard</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Real-time insights and comprehensive analytics • Last updated: Just now
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm">
            <Filter className="h-4 w-4" />
            <span>Filters</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
          <button 
            onClick={() => setRefreshKey(prev => prev + 1)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Advanced KPI Cards with Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { 
            label: 'Total Revenue', 
            value: '$2.4M', 
            change: '+23.5%', 
            trend: 'up',
            vsLabel: 'vs last month',
            icon: <DollarSign className="h-5 w-5" />, 
            color: 'blue',
            sparkline: [20, 35, 25, 45, 40, 60, 55, 70, 65, 80, 75, 85],
            target: '$2.5M',
            progress: 96
          },
          { 
            label: 'Active Users', 
            value: '48.2K', 
            change: '+18.2%', 
            trend: 'up',
            vsLabel: 'vs last month',
            icon: <Users className="h-5 w-5" />, 
            color: 'green',
            sparkline: [30, 40, 35, 50, 45, 55, 50, 60, 58, 65, 63, 70],
            target: '50K',
            progress: 96.4
          },
          { 
            label: 'Conversion Rate', 
            value: '4.8%', 
            change: '+2.4%', 
            trend: 'up',
            vsLabel: 'vs last month',
            icon: <Target className="h-5 w-5" />, 
            color: 'purple',
            sparkline: [25, 30, 28, 35, 32, 40, 38, 42, 40, 45, 43, 48],
            target: '5%',
            progress: 96
          },
          { 
            label: 'Avg. Order Value', 
            value: '$156', 
            change: '-3.2%', 
            trend: 'down',
            vsLabel: 'vs last month',
            icon: <ShoppingCart className="h-5 w-5" />, 
            color: 'orange',
            sparkline: [80, 85, 82, 88, 85, 92, 90, 95, 93, 98, 95, 100],
            target: '$165',
            progress: 94.5
          },
        ].map((stat, i) => (
          <Card key={i} className="p-5 relative overflow-hidden">
            {/* Background Gradient */}
            <div className={`absolute top-0 right-0 w-24 h-24 bg-${stat.color}-100 dark:bg-${stat.color}-900/20 rounded-full -mr-12 -mt-12 opacity-50`}></div>
            
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">{stat.label}</p>
                <div className={`p-2 bg-${stat.color}-50 dark:bg-${stat.color}-900/30 rounded-lg`}>
                  <div className={`text-${stat.color}-600 dark:text-${stat.color}-400`}>
                    {stat.icon}
                  </div>
                </div>
              </div>
              
              <div className="mb-3">
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">{stat.value}</p>
                <div className="flex items-center space-x-2">
                  {stat.trend === 'up' ? (
                    <ArrowUpRight className={`h-4 w-4 text-green-600 dark:text-green-400`} />
                  ) : (
                    <ArrowDownRight className={`h-4 w-4 text-red-600 dark:text-red-400`} />
                  )}
                  <span className={`text-sm font-medium ${stat.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {stat.change}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{stat.vsLabel}</span>
                </div>
              </div>

              {/* Sparkline */}
              <div className="mb-3 h-12 flex items-end space-x-0.5">
                {stat.sparkline.map((height, idx) => (
                  <div
                    key={idx}
                    className={`flex-1 bg-${stat.color}-300 dark:bg-${stat.color}-700 rounded-t`}
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>

              {/* Target Progress */}
              <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Target: {stat.target}</span>
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{stat.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                  <div 
                    className={`bg-${stat.color}-600 dark:bg-${stat.color}-500 h-1.5 rounded-full transition-all`}
                    style={{ width: `${stat.progress}%` }}
                  />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend Chart */}
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Revenue Trend</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Last 12 months performance</p>
            </div>
            <div className="flex items-center space-x-2">
              <button className="px-3 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg">Revenue</button>
              <button className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">Orders</button>
            </div>
          </div>
          <div className="h-64 flex items-end justify-between space-x-2">
            {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map((month, i) => {
              const heights = [45, 55, 50, 65, 60, 75, 70, 85, 80, 90, 85, 95];
              const height = heights[i] ?? 50;
              return (
                <div key={i} className="flex-1 flex flex-col items-center">
                  <div className="w-full bg-gradient-to-t from-blue-600 to-blue-400 dark:from-blue-700 dark:to-blue-500 rounded-t-lg mb-2 relative group cursor-pointer hover:from-blue-700 hover:to-blue-500 dark:hover:from-blue-600 dark:hover:to-blue-400 transition-colors" style={{ height: `${height}%` }}>
                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      ${(height * 30 + 200).toFixed(0)}K
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{month}</span>
                </div>
              );
            })}
          </div>
          {/* Legend */}
          <div className="flex items-center justify-center space-x-6 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-blue-600"></div>
              <span className="text-xs text-gray-600 dark:text-gray-400">Revenue</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-green-600"></div>
              <span className="text-xs text-gray-600 dark:text-gray-400">Forecast</span>
            </div>
          </div>
        </Card>

        {/* Conversion Funnel */}
        <Card className="p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Conversion Funnel</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">User journey analysis</p>
          </div>
          <div className="space-y-4">
            {[
              { label: 'Visitors', value: 10000, percentage: 100, color: 'blue' },
              { label: 'Sign Ups', value: 3500, percentage: 35, color: 'purple' },
              { label: 'Trials', value: 2100, percentage: 21, color: 'green' },
              { label: 'Purchases', value: 480, percentage: 4.8, color: 'orange' },
            ].map((stage, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{stage.label}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{stage.value.toLocaleString()}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">({stage.percentage}%)</span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className={`bg-${stage.color}-600 dark:bg-${stage.color}-500 h-2 rounded-full transition-all`}
                    style={{ width: `${stage.percentage}%` }}
                  />
                </div>
                {i < 3 && (
                  <div className="text-center mt-1">
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      ↓ {100 - stage.percentage}% drop
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Performance Insights & Geographic Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Insights */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Performance Insights</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">AI-powered recommendations</p>
            </div>
            <Zap className="h-5 w-5 text-yellow-500" />
          </div>
          <div className="space-y-4">
            {[
              {
                type: 'success',
                title: 'Peak Performance Period',
                description: 'Tuesday-Thursday 2-4 PM shows 35% higher conversion rates',
                icon: <TrendingUp className="h-4 w-4" />,
                action: 'Schedule campaigns'
              },
              {
                type: 'warning',
                title: 'Bounce Rate Alert',
                description: 'Landing page bounce rate increased by 12% this week',
                icon: <AlertCircle className="h-4 w-4" />,
                action: 'Optimize page'
              },
              {
                type: 'info',
                title: 'Growth Opportunity',
                description: 'Mobile traffic increased 45% but conversion is 30% lower',
                icon: <MousePointerClick className="h-4 w-4" />,
                action: 'Improve mobile UX'
              },
              {
                type: 'success',
                title: 'Target Achievement',
                description: 'Q4 revenue target achieved 23 days ahead of schedule',
                icon: <Award className="h-4 w-4" />,
                action: 'View report'
              },
            ].map((insight, i) => (
              <div key={i} className={`p-4 rounded-lg border-l-4 ${
                insight.type === 'success' ? 'bg-green-50 dark:bg-green-900/10 border-green-500' :
                insight.type === 'warning' ? 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-500' :
                'bg-blue-50 dark:bg-blue-900/10 border-blue-500'
              }`}>
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-lg ${
                    insight.type === 'success' ? 'bg-green-100 dark:bg-green-900/30' :
                    insight.type === 'warning' ? 'bg-yellow-100 dark:bg-yellow-900/30' :
                    'bg-blue-100 dark:bg-blue-900/30'
                  }`}>
                    <div className={`${
                      insight.type === 'success' ? 'text-green-600 dark:text-green-400' :
                      insight.type === 'warning' ? 'text-yellow-600 dark:text-yellow-400' :
                      'text-blue-600 dark:text-blue-400'
                    }`}>
                      {insight.icon}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{insight.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{insight.description}</p>
                    <button className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline">
                      {insight.action} →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Geographic Distribution */}
        <Card className="p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Geographic Distribution</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Top 5 regions by revenue</p>
          </div>
          <div className="space-y-4">
            {[
              { country: 'United States', revenue: '$856K', percentage: 35.7, flag: '🇺🇸', change: '+12%' },
              { country: 'United Kingdom', revenue: '$432K', percentage: 18.0, flag: '🇬🇧', change: '+8%' },
              { country: 'Germany', revenue: '$298K', percentage: 12.4, flag: '🇩🇪', change: '+15%' },
              { country: 'Canada', revenue: '$234K', percentage: 9.8, flag: '🇨🇦', change: '+5%' },
              { country: 'Australia', revenue: '$189K', percentage: 7.9, flag: '🇦🇺', change: '+22%' },
            ].map((region, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div className="flex items-center space-x-3 flex-1">
                  <span className="text-2xl">{region.flag}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-900 dark:text-gray-100">{region.country}</span>
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{region.revenue}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <div 
                          className="bg-blue-600 dark:bg-blue-500 h-1.5 rounded-full"
                          style={{ width: `${region.percentage}%` }}
                        />
                      </div>
                      <span className="text-xs text-green-600 dark:text-green-400 font-medium">{region.change}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="mt-4 w-full py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors flex items-center justify-center space-x-2">
            <Globe className="h-4 w-4" />
            <span>View all regions</span>
          </button>
        </Card>
      </div>

      {/* Activity Timeline & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real-time Activity Timeline */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Real-time Activity</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Live updates and events</p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-gray-500 dark:text-gray-400">Live</span>
            </div>
          </div>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {[
              { time: '2m ago', user: 'Sarah Wilson', action: 'completed purchase', amount: '$299', type: 'purchase' },
              { time: '5m ago', user: 'John Doe', action: 'started trial', type: 'trial' },
              { time: '8m ago', user: 'Mike Johnson', action: 'upgraded to Pro', amount: '$99/mo', type: 'upgrade' },
              { time: '12m ago', user: 'Emily Davis', action: 'signed up', type: 'signup' },
              { time: '15m ago', user: 'Alex Brown', action: 'completed purchase', amount: '$149', type: 'purchase' },
              { time: '18m ago', user: 'Lisa Anderson', action: 'cancelled subscription', type: 'cancel' },
            ].map((activity, i) => (
              <div key={i} className="flex items-start space-x-3 pb-4 border-b border-gray-200 dark:border-gray-700 last:border-0">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  activity.type === 'purchase' ? 'bg-green-500' :
                  activity.type === 'upgrade' ? 'bg-blue-500' :
                  activity.type === 'trial' ? 'bg-purple-500' :
                  activity.type === 'signup' ? 'bg-orange-500' :
                  'bg-red-500'
                }`}></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-gray-100">
                    <span className="font-medium">{activity.user}</span> {activity.action}
                    {activity.amount && (
                      <span className="font-bold text-green-600 dark:text-green-400 ml-1">{activity.amount}</span>
                    )}
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Clock className="h-3 w-3 text-gray-400" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">{activity.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Products */}
        <Card className="p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Top Performing Products</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Best sellers this month</p>
          </div>
          <div className="space-y-4">
            {[
              { name: 'Premium SaaS Plan', sales: 1248, revenue: '$374K', growth: '+28%', rank: 1 },
              { name: 'Enterprise Bundle', sales: 892, revenue: '$267K', growth: '+15%', rank: 2 },
              { name: 'Starter Package', sales: 2156, revenue: '$215K', growth: '+12%', rank: 3 },
              { name: 'Professional Suite', sales: 634, revenue: '$190K', growth: '+32%', rank: 4 },
              { name: 'Basic Plan', sales: 3456, revenue: '$173K', growth: '+8%', rank: 5 },
            ].map((product, i) => (
              <div key={i} className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  i === 0 ? 'bg-yellow-500 text-white' :
                  i === 1 ? 'bg-gray-400 text-white' :
                  i === 2 ? 'bg-orange-500 text-white' :
                  'bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                }`}>
                  {product.rank}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-gray-100 truncate">{product.name}</p>
                  <div className="flex items-center space-x-4 mt-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400">{product.sales.toLocaleString()} sales</span>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{product.revenue}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-medium text-green-600 dark:text-green-400">{product.growth}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Default Demo Content (backwards compatibility)
const DemoContent = ClassicContent;

const LayoutDemoContent = () => {
  const { config } = useLayout();

  const getLayoutProps = () => {
    const baseProps = {
      sidebarItems,
      headerTitle: 'Layout Demo',
      headerLogo: (
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-md bg-gradient-to-br from-blue-500 to-purple-600 dark:from-blue-600 dark:to-purple-700 flex items-center justify-center text-white font-bold text-sm">
            S
          </div>
        </div>
      ),
      actions: (
        <div className="flex items-center space-x-2 sm:space-x-3">
          <LayoutSelector variant="dropdown" showLabel={false} />
          <ColorSchemeSwitcher variant="button" />
          <ThemeSwitcher variant="toggle" size="sm" />
        </div>
      ),
    };

    switch (config.variant) {
      case 'classic':
        return { ...baseProps, children: <ClassicContent /> };
      case 'minimal':
        return { ...baseProps, navItems: sidebarItems.slice(0, 6), children: <MinimalContent /> };
      case 'horizontal':
        return { ...baseProps, navItems, children: <HorizontalContent /> };
      case 'compact':
        return { ...baseProps, children: <CompactContent /> };
      case 'split':
        return {
          ...baseProps,
          headerTitle: 'Split Panel Dashboard',
          sidebarItems,
          leftPanel: (
            <div className="p-6 space-y-6 h-full">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Quick Actions</h2>
                <div className="space-y-2">
                  {[
                    { label: 'Create New Project', icon: <FileText className="h-4 w-4" />, color: 'blue' },
                    { label: 'Add Team Member', icon: <Users className="h-4 w-4" />, color: 'green' },
                    { label: 'Schedule Meeting', icon: <Calendar className="h-4 w-4" />, color: 'purple' },
                    { label: 'View Reports', icon: <BarChart3 className="h-4 w-4" />, color: 'orange' },
                    { label: 'Send Message', icon: <Mail className="h-4 w-4" />, color: 'pink' },
                  ].map((action, i) => (
                    <button
                      key={i}
                      className="w-full flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-left"
                    >
                      <div className={`p-2 bg-${action.color}-100 dark:bg-${action.color}-900/30 rounded-lg`}>
                        <div className={`text-${action.color}-600 dark:text-${action.color}-400`}>
                          {action.icon}
                        </div>
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Recent Activity</h2>
                <div className="space-y-3">
                  {[
                    { user: 'John Doe', action: 'created a new project', time: '2 min ago', avatar: 'JD' },
                    { user: 'Jane Smith', action: 'updated settings', time: '15 min ago', avatar: 'JS' },
                    { user: 'Mike Johnson', action: 'completed task', time: '1 hour ago', avatar: 'MJ' },
                    { user: 'Sarah Wilson', action: 'commented on ticket', time: '2 hours ago', avatar: 'SW' },
                  ].map((activity, i) => (
                    <div key={i} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                      <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                        {activity.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 dark:text-gray-100">
                          <span className="font-medium">{activity.user}</span> {activity.action}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Stats</h2>
                <div className="space-y-3">
                  {[
                    { label: 'Active Projects', value: '12', change: '+3' },
                    { label: 'Team Members', value: '24', change: '+2' },
                    { label: 'Tasks Today', value: '8', change: '+1' },
                  ].map((stat, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</span>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-900 dark:text-gray-100">{stat.value}</div>
                        <div className="text-xs text-green-600 dark:text-green-400">{stat.change}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ),
          rightPanel: (
            <div className="p-6 space-y-6 h-full">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Dashboard Overview</h2>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { title: 'Revenue', value: '$45.2K', change: '+12%', icon: <CreditCard className="h-5 w-5" />, color: 'blue' },
                    { title: 'Users', value: '1,234', change: '+8%', icon: <Users className="h-5 w-5" />, color: 'green' },
                    { title: 'Orders', value: '423', change: '+5%', icon: <ShoppingCart className="h-5 w-5" />, color: 'orange' },
                    { title: 'Growth', value: '18%', change: '+3%', icon: <TrendingUp className="h-5 w-5" />, color: 'purple' },
                  ].map((stat, i) => (
                    <Card key={i} className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className={`p-2 bg-${stat.color}-100 dark:bg-${stat.color}-900/30 rounded-lg`}>
                          <div className={`text-${stat.color}-600 dark:text-${stat.color}-400`}>
                            {stat.icon}
                          </div>
                        </div>
                        <span className="text-xs text-green-600 dark:text-green-400 font-medium">{stat.change}</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{stat.title}</p>
                      <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Recent Projects</h2>
                <div className="space-y-3">
                  {[
                    { name: 'Website Redesign', progress: 75, status: 'In Progress', team: 4 },
                    { name: 'Mobile App', progress: 45, status: 'In Progress', team: 3 },
                    { name: 'API Integration', progress: 90, status: 'Almost Done', team: 2 },
                    { name: 'Marketing Campaign', progress: 100, status: 'Completed', team: 5 },
                  ].map((project, i) => (
                    <Card key={i} className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">{project.name}</h3>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{project.status}</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
                        <div className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full" style={{ width: `${project.progress}%` }}></div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500 dark:text-gray-400">{project.progress}% complete</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{project.team} members</span>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Upcoming Events</h2>
                <div className="space-y-3">
                  {[
                    { title: 'Team Standup', time: '10:00 AM', date: 'Today' },
                    { title: 'Client Review', time: '2:00 PM', date: 'Today' },
                    { title: 'Sprint Planning', time: '10:00 AM', date: 'Tomorrow' },
                  ].map((event, i) => (
                    <div key={i} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                      <div className="flex-shrink-0 w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{event.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{event.date} • {event.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ),
        };
      case 'three-column':
        return {
          ...baseProps,
          headerTitle: 'Three Column Dashboard',
          sidebarItems,
          leftColumn: (
            <div className="p-6 space-y-6 h-full">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Navigation</h2>
                <nav className="space-y-2">
                  {[
                    { label: 'Dashboard', icon: <Home className="h-4 w-4" />, active: true },
                    { label: 'Projects', icon: <Folder className="h-4 w-4" /> },
                    { label: 'Team', icon: <Users className="h-4 w-4" /> },
                    { label: 'Reports', icon: <BarChart3 className="h-4 w-4" /> },
                    { label: 'Settings', icon: <Settings className="h-4 w-4" /> },
                  ].map((item, i) => (
                    <a
                      key={i}
                      href="#"
                      className={cn(
                        "flex items-center space-x-3 p-3 rounded-lg transition-colors",
                        item.active
                          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
                          : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                      )}
                    >
                      <span>{item.icon}</span>
                      <span className="font-medium">{item.label}</span>
                    </a>
                  ))}
                </nav>
              </div>
              
              <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Filters</h2>
                <div className="space-y-2">
                  {['All', 'Active', 'Pending', 'Completed', 'Archived'].map((filter, i) => (
                    <button
                      key={i}
                      className={cn(
                        "w-full text-left p-2 rounded-lg transition-colors text-sm",
                        i === 0
                          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium"
                          : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                      )}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ),
          middleColumn: (
            <div className="p-6">
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-gray-100">Dashboard Overview</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Monitor your key metrics and performance</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {[
                      { title: 'Revenue', value: '$45.2K', change: '+12%', icon: <DollarSign className="h-5 w-5" />, color: 'blue' },
                      { title: 'Users', value: '1,234', change: '+8%', icon: <Users className="h-5 w-5" />, color: 'green' },
                      { title: 'Orders', value: '423', change: '+5%', icon: <ShoppingCart className="h-5 w-5" />, color: 'orange' },
                      { title: 'Growth', value: '18%', change: '+3%', icon: <TrendingUp className="h-5 w-5" />, color: 'purple' },
                    ].map((stat, i) => (
                      <Card key={i} className="p-5">
                        <div className="flex items-center justify-between mb-3">
                          <div className={`p-2 bg-${stat.color}-100 dark:bg-${stat.color}-900/30 rounded-lg`}>
                            <div className={`text-${stat.color}-600 dark:text-${stat.color}-400`}>
                              {stat.icon}
                            </div>
                          </div>
                          <span className="text-xs text-green-600 dark:text-green-400 font-medium">{stat.change}</span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{stat.title}</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
                      </Card>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Recent Projects</h3>
                  <div className="space-y-3">
                    {[
                      { name: 'Website Redesign', progress: 75, status: 'In Progress', team: 4, due: 'Feb 15' },
                      { name: 'Mobile App Development', progress: 45, status: 'In Progress', team: 3, due: 'Mar 1' },
                      { name: 'API Integration', progress: 90, status: 'Almost Done', team: 2, due: 'Feb 10' },
                      { name: 'Marketing Campaign', progress: 100, status: 'Completed', team: 5, due: 'Completed' },
                    ].map((project, i) => (
                      <Card key={i} className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{project.name}</h4>
                            <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                              <span>{project.status}</span>
                              <span>•</span>
                              <span>{project.team} members</span>
                              <span>•</span>
                              <span>Due: {project.due}</span>
                            </div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all" style={{ width: `${project.progress}%` }}></div>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-500 dark:text-gray-400">{project.progress}% complete</span>
                          <button className="text-xs text-blue-600 dark:text-blue-400 hover:underline">View details →</button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Team Performance</h3>
                  <div className="space-y-4">
                    {[
                      { member: 'John Doe', tasks: 24, completed: 20, efficiency: 83, avatar: 'JD' },
                      { member: 'Jane Smith', tasks: 18, completed: 16, efficiency: 89, avatar: 'JS' },
                      { member: 'Mike Johnson', tasks: 22, completed: 19, efficiency: 86, avatar: 'MJ' },
                    ].map((member, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                            {member.avatar}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-gray-100">{member.member}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{member.completed}/{member.tasks} tasks completed</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{member.efficiency}%</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Efficiency</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          ),
          rightColumn: (
            <div className="p-6 space-y-6 h-full">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Activity Feed</h3>
                <div className="space-y-3">
                  {[
                    { user: 'John Doe', action: 'created project "Website Redesign"', time: '2m ago', type: 'create', avatar: 'JD' },
                    { user: 'Jane Smith', action: 'updated user permissions', time: '15m ago', type: 'update', avatar: 'JS' },
                    { user: 'Mike Johnson', action: 'completed task "Setup Database"', time: '1h ago', type: 'complete', avatar: 'MJ' },
                    { user: 'Sarah Wilson', action: 'commented on ticket #245', time: '2h ago', type: 'comment', avatar: 'SW' },
                    { user: 'Tom Brown', action: 'assigned task to Emily', time: '3h ago', type: 'assign', avatar: 'TB' },
                    { user: 'Emily Davis', action: 'uploaded document "Project Plan.pdf"', time: '4h ago', type: 'upload', avatar: 'ED' },
                  ].map((activity, i) => (
                    <div key={i} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                        {activity.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 dark:text-gray-100">
                          <span className="font-medium">{activity.user}</span> {activity.action}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Notifications</h3>
                <div className="space-y-2">
                  {[
                    { text: 'New team member joined', type: 'info', time: '30m ago' },
                    { text: 'Project deadline approaching', type: 'warning', time: '1h ago' },
                    { text: 'System backup completed', type: 'success', time: '2h ago' },
                  ].map((notif, i) => (
                    <div key={i} className={`p-3 rounded-lg text-sm border-l-4 ${
                      notif.type === 'info' ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-500' :
                      notif.type === 'warning' ? 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-500' :
                      'bg-green-50 dark:bg-green-900/10 border-green-500'
                    }`}>
                      <p className="text-gray-900 dark:text-gray-100">{notif.text}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{notif.time}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Tasks Completed', value: '124', change: '+12', color: 'green' },
                    { label: 'Active Projects', value: '8', change: '+2', color: 'blue' },
                    { label: 'Team Members', value: '24', change: '+3', color: 'purple' },
                  ].map((stat, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</span>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-900 dark:text-gray-100">{stat.value}</div>
                        <div className={`text-xs font-medium ${
                          stat.color === 'green' ? 'text-green-600 dark:text-green-400' :
                          stat.color === 'blue' ? 'text-blue-600 dark:text-blue-400' :
                          'text-purple-600 dark:text-purple-400'
                        }`}>
                          {stat.change}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ),
        };
      case 'centered':
        return { ...baseProps, navItems: sidebarItems.slice(0, 6), children: <CenteredContent /> };
      case 'workspace':
        return { ...baseProps, tabs: getWorkspaceTabs() };
      case 'command-palette':
        return {
          ...baseProps,
          headerTitle: 'Command Palette',
          commands: [
            { id: '1', label: 'Open Dashboard', action: () => console.log('Dashboard'), keywords: ['dashboard', 'home', 'main'], category: 'Navigation', icon: <Home className="h-4 w-4" /> },
            { id: '2', label: 'Create New Project', action: () => console.log('Create'), keywords: ['new', 'create', 'project', 'add'], category: 'Actions', icon: <Folder className="h-4 w-4" /> },
            { id: '3', label: 'Search Files', action: () => console.log('Search'), keywords: ['search', 'files', 'find', 'look'], category: 'Search', icon: <FileText className="h-4 w-4" /> },
            { id: '4', label: 'Open Settings', action: () => console.log('Settings'), keywords: ['settings', 'preferences', 'config', 'options'], category: 'Settings', icon: <Settings className="h-4 w-4" /> },
            { id: '5', label: 'View Analytics', action: () => console.log('Analytics'), keywords: ['analytics', 'stats', 'metrics', 'reports'], category: 'Analytics', icon: <BarChart3 className="h-4 w-4" /> },
            { id: '6', label: 'New Document', action: () => console.log('New Doc'), keywords: ['document', 'doc', 'new', 'create'], category: 'Actions', icon: <FileText className="h-4 w-4" /> },
            { id: '7', label: 'Send Message', action: () => console.log('Message'), keywords: ['message', 'send', 'mail', 'email'], category: 'Communication', icon: <Mail className="h-4 w-4" /> },
            { id: '8', label: 'View Calendar', action: () => console.log('Calendar'), keywords: ['calendar', 'schedule', 'events', 'meetings'], category: 'Navigation', icon: <Calendar className="h-4 w-4" /> },
            { id: '9', label: 'Manage Users', action: () => console.log('Users'), keywords: ['users', 'people', 'team', 'members'], category: 'Management', icon: <Users className="h-4 w-4" /> },
            { id: '10', label: 'Export Data', action: () => console.log('Export'), keywords: ['export', 'download', 'csv', 'pdf'], category: 'Actions', icon: <Download className="h-4 w-4" /> },
          ],
        };
      case 'dashboard':
        return {
          ...baseProps,
          pageTitle: 'Dashboard Overview',
          pageDescription: 'Monitor your business metrics and performance',
          breadcrumbs: [
            { label: 'Dashboard', href: '#' },
            { label: 'Overview' },
          ],
          showSearch: true,
          children: <DashboardContent />,
        };
      case 'dashboard-pro':
        return {
          ...baseProps,
          headerTitle: 'Analytics Dashboard Pro',
          pageTitle: 'Advanced Analytics Dashboard',
          pageDescription: 'Comprehensive analytics with AI-powered insights, real-time data, and advanced reporting',
          breadcrumbs: [
            { label: 'Dashboard', href: '#' },
            { label: 'Analytics', href: '#' },
            { label: 'Pro Dashboard' },
          ],
          showSearch: true,
          children: <DashboardProContent />,
        };
      case 'kanban':
        return {
          ...baseProps,
          headerTitle: 'Project Board',
          columns: [
            {
              id: 'todo',
              title: 'To Do',
              cards: [
                { id: '1', title: 'Design landing page', description: 'Create wireframes and mockups', assignee: 'John Doe' },
                { id: '2', title: 'Setup database', description: 'Configure PostgreSQL database', assignee: 'Jane Smith' },
                { id: '3', title: 'API documentation', description: 'Write API docs for developers', assignee: 'Mike Johnson' },
              ],
            },
            {
              id: 'in-progress',
              title: 'In Progress',
              cards: [
                { id: '4', title: 'User authentication', description: 'Implement OAuth and JWT', assignee: 'John Doe' },
                { id: '5', title: 'Dashboard widgets', description: 'Build analytics widgets', assignee: 'Sarah Wilson' },
              ],
            },
            {
              id: 'review',
              title: 'Review',
              cards: [
                { id: '6', title: 'Code review', description: 'Review PR #123', assignee: 'Jane Smith' },
              ],
            },
            {
              id: 'done',
              title: 'Done',
              cards: [
                { id: '7', title: 'Deploy to staging', description: 'Successful deployment', assignee: 'Mike Johnson' },
                { id: '8', title: 'Write tests', description: 'Unit and integration tests', assignee: 'John Doe' },
              ],
            },
          ],
        };
      case 'table':
        return {
          ...baseProps,
          pageTitle: 'Users',
          pageDescription: 'Manage user accounts and permissions',
          actions: undefined, // Remove actions from PageHeader since they're in main header
          columns: [
            { key: 'name', label: 'Name', sortable: true },
            { key: 'email', label: 'Email', sortable: true },
            { key: 'role', label: 'Role', sortable: true },
            { key: 'status', label: 'Status', sortable: true },
            { key: 'actions', label: 'Actions' },
          ],
          rows: [
            { id: '1', name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
            { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'Editor', status: 'Active' },
            { id: '3', name: 'Mike Johnson', email: 'mike@example.com', role: 'Viewer', status: 'Inactive' },
            { id: '4', name: 'Sarah Wilson', email: 'sarah@example.com', role: 'Editor', status: 'Active' },
            { id: '5', name: 'Tom Brown', email: 'tom@example.com', role: 'Viewer', status: 'Active' },
            { id: '6', name: 'Emily Davis', email: 'emily@example.com', role: 'Admin', status: 'Active' },
          ],
        };
      case 'ai':
        return {
          ...baseProps,
          headerTitle: 'AI-Powered Dashboard',
          sidebarItems,
          aiSuggestions: [
            'Show revenue trends',
            'Analyze user behavior',
            'Generate monthly report',
            'What are my top products?',
            'Compare this month vs last month',
          ],
          children: (
            <div className="space-y-6">
              <div className="text-center py-8">
                <div className="inline-flex p-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mb-4">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">AI-Powered Insights</h1>
                <p className="text-gray-600 dark:text-gray-400">Ask the AI assistant anything about your data</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { title: 'Smart Analytics', description: 'AI-powered data analysis', icon: <TrendingUp className="h-6 w-6" /> },
                  { title: 'Predictive Insights', description: 'Forecast future trends', icon: <Activity className="h-6 w-6" /> },
                  { title: 'Auto Reports', description: 'Automated report generation', icon: <BarChart3 className="h-6 w-6" /> },
                ].map((card, i) => (
                  <Card key={i} className="p-6 text-center">
                    <div className="inline-flex p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg mb-4">
                      <div className="text-purple-600 dark:text-purple-400">{card.icon}</div>
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">{card.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{card.description}</p>
                  </Card>
                ))}
              </div>
            </div>
          ),
        };
      case 'document':
        return {
          ...baseProps,
          headerTitle: 'Document Editor',
          sidebarItems,
          children: (
            <div className="space-y-6 prose prose-lg dark:prose-invert max-w-none">
              <div className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                  SaaS Platform - Technical Documentation
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                  Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Authors: Engineering Team • Version 2.1.0
                </p>
              </div>

              <div className="border-l-4 border-blue-500 dark:border-blue-400 pl-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-r mb-8">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  <strong>Executive Summary:</strong> This document outlines the architecture, features, and implementation details of our SaaS platform. It serves as a comprehensive guide for developers, stakeholders, and future contributors.
                </p>
              </div>

              <section className="space-y-4">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-12 mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
                  1. Overview
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  Our SaaS platform is a comprehensive solution designed to help businesses manage their operations, analytics, and customer relationships. Built with modern technologies, it offers scalability, security, and an intuitive user experience.
                </p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  The platform consists of multiple integrated modules including user management, analytics dashboard, CRM capabilities, and a flexible layout system that adapts to various use cases.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-12 mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
                  2. Architecture
                </h2>
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-8 mb-3">
                  2.1 System Components
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  The platform is built using a modern tech stack:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300 ml-4">
                  <li><strong>Frontend:</strong> React with Next.js framework for server-side rendering and optimized performance</li>
                  <li><strong>Styling:</strong> TailwindCSS for utility-first styling with custom design system</li>
                  <li><strong>State Management:</strong> React Context API for global state management</li>
                  <li><strong>UI Components:</strong> shadcn/ui component library with custom enhancements</li>
                  <li><strong>Animations:</strong> Framer Motion for smooth transitions and interactions</li>
                </ul>

                <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-8 mb-3">
                  2.2 Layout System
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  Our modular layout system provides 22+ professional layouts including:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300 ml-4">
                  <li>Classic dashboard layouts for analytics and reporting</li>
                  <li>CRM layouts for customer relationship management</li>
                  <li>Kanban boards for project management</li>
                  <li>Document editors for content creation</li>
                  <li>Chat interfaces for real-time communication</li>
                  <li>And many more specialized layouts for different use cases</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-12 mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
                  3. Key Features
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
                  <div className="p-4 border border-gray-200 dark:border-gray-800 rounded-lg">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">🔄 Real-time Collaboration</h4>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Multiple users can work on documents simultaneously with live updates and conflict resolution.
                    </p>
                  </div>
                  <div className="p-4 border border-gray-200 dark:border-gray-800 rounded-lg">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">📊 Advanced Analytics</h4>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Comprehensive data visualization with customizable charts, graphs, and real-time metrics.
                    </p>
                  </div>
                  <div className="p-4 border border-gray-200 dark:border-gray-800 rounded-lg">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">🔒 Enterprise Security</h4>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Role-based access control, data encryption, and compliance with industry standards.
                    </p>
                  </div>
                  <div className="p-4 border border-gray-200 dark:border-gray-800 rounded-lg">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">⚡ Performance Optimized</h4>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Built for speed with lazy loading, code splitting, and optimized rendering.
                    </p>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-12 mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
                  4. Implementation Details
                </h2>
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-8 mb-3">
                  4.1 Theme System
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  The platform supports multiple themes including light mode, dark mode, and system preference detection. Additionally, users can choose from 10+ color schemes to personalize their experience.
                </p>
                <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg my-4 border border-gray-200 dark:border-gray-800">
                  <code className="text-sm text-gray-800 dark:text-gray-200">
                    {`// Theme configuration example
const theme = {
  mode: 'dark',
  colorScheme: 'blue',
  colors: {
    primary: '#3B82F6',
    secondary: '#8B5CF6',
    // ... more colors
  }
}`}
                  </code>
                </div>

                <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-8 mb-3">
                  4.2 Responsive Design
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  All layouts are fully responsive and optimized for various screen sizes:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300 ml-4">
                  <li><strong>Mobile:</strong> Optimized for phones with collapsible sidebars and touch-friendly interactions</li>
                  <li><strong>Tablet:</strong> Adaptive layouts that utilize available screen space efficiently</li>
                  <li><strong>Desktop:</strong> Full-featured layouts with all capabilities enabled</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-12 mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
                  5. Getting Started
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  To start using the platform:
                </p>
                <ol className="list-decimal list-inside space-y-2 text-gray-700 dark:text-gray-300 ml-4">
                  <li>Access the layout demo page to explore available layouts</li>
                  <li>Select a layout that best fits your use case</li>
                  <li>Customize the theme and color scheme to match your brand</li>
                  <li>Configure sidebar items and navigation structure</li>
                  <li>Add your own content and start building your application</li>
                </ol>
              </section>

              <section className="space-y-4">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-12 mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
                  6. Best Practices
                </h2>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 dark:border-yellow-400 pl-4 py-3 rounded-r my-4">
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-2">
                    <strong>💡 Tip:</strong> Always test your layouts across different screen sizes and themes before deploying to production.
                  </p>
                </div>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300 ml-4">
                  <li>Use semantic HTML for better accessibility</li>
                  <li>Optimize images and assets for faster load times</li>
                  <li>Test with screen readers for accessibility compliance</li>
                  <li>Monitor performance metrics and optimize accordingly</li>
                  <li>Keep documentation up to date as features evolve</li>
                </ul>
              </section>

              <section className="space-y-4 mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                  7. Conclusion
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  This SaaS platform provides a robust, scalable, and user-friendly solution for modern business needs. With its flexible layout system, comprehensive features, and modern architecture, it serves as an excellent foundation for building enterprise-grade applications.
                </p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mt-4">
                  For questions or support, please refer to our help documentation or contact the development team.
                </p>
              </section>

              <div className="mt-12 pt-6 border-t border-gray-200 dark:border-gray-800">
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                  Document ID: DOC-2024-001 | Confidential - Internal Use Only
                </p>
              </div>
            </div>
          ),
        };
      case 'chat':
        return {
          ...baseProps,
          headerTitle: 'Messages',
          sidebarItems,
          contacts: [
            { id: '1', name: 'John Doe', lastMessage: 'Hey, are you free today?', timestamp: '2m ago', unread: 2, online: true },
            { id: '2', name: 'Sarah Wilson', lastMessage: 'Thanks for the help!', timestamp: '1h ago', online: true },
            { id: '3', name: 'Mike Johnson', lastMessage: 'See you tomorrow', timestamp: '3h ago' },
            { id: '4', name: 'Emily Davis', lastMessage: 'Can we reschedule?', timestamp: '1d ago', unread: 1 },
          ],
          messages: [
            { id: '1', sender: { name: 'John Doe' }, content: 'Hey! How are you doing?', timestamp: '10:30 AM', isOwn: false },
            { id: '2', sender: { name: 'You' }, content: 'I\'m doing great, thanks for asking!', timestamp: '10:32 AM', isOwn: true },
            { id: '3', sender: { name: 'John Doe' }, content: 'That\'s awesome! Want to grab coffee later?', timestamp: '10:33 AM', isOwn: false },
            { id: '4', sender: { name: 'You' }, content: 'Sure, I\'d love to! What time works for you?', timestamp: '10:35 AM', isOwn: true },
          ],
        };
      case 'calendar':
        return {
          ...baseProps,
          headerTitle: 'Calendar',
          sidebarItems,
          events: [
            {
              id: '1',
              title: 'Team Meeting',
              start: new Date(2024, 0, 15, 10, 0),
              end: new Date(2024, 0, 15, 11, 0),
              location: 'Conference Room A',
              color: 'blue',
            },
            {
              id: '2',
              title: 'Project Review',
              start: new Date(2024, 0, 16, 14, 0),
              end: new Date(2024, 0, 16, 16, 0),
              location: 'Office',
              color: 'green',
            },
            {
              id: '3',
              title: 'Client Call',
              start: new Date(2024, 0, 18, 9, 0),
              end: new Date(2024, 0, 18, 10, 0),
              color: 'purple',
            },
            {
              id: '4',
              title: 'Workshop',
              start: new Date(2024, 0, 20, 13, 0),
              end: new Date(2024, 0, 20, 17, 0),
              location: 'Training Room',
              color: 'orange',
            },
          ],
        };
      case 'admin-panel':
        return {
          ...baseProps,
          headerTitle: 'Admin Panel',
          pageTitle: 'User Management',
          pageDescription: 'Manage users, roles, and permissions across your platform',
          breadcrumbs: [
            { label: 'Admin', href: '#' },
            { label: 'Users' },
          ],
          users: [
            { id: '1', name: 'John Doe', email: 'john@example.com', role: 'Super Admin', status: 'active', lastActive: '2 min ago', joined: 'Jan 2023', avatar: 'JD', permissions: ['all'] },
            { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'Admin', status: 'active', lastActive: '15 min ago', joined: 'Feb 2023', avatar: 'JS', permissions: ['users', 'content', 'settings'] },
            { id: '3', name: 'Mike Johnson', email: 'mike@example.com', role: 'Moderator', status: 'inactive', lastActive: '2 days ago', joined: 'Mar 2023', avatar: 'MJ', permissions: ['content', 'comments'] },
            { id: '4', name: 'Sarah Wilson', email: 'sarah@example.com', role: 'Admin', status: 'active', lastActive: '5 min ago', joined: 'Apr 2023', avatar: 'SW', permissions: ['users', 'analytics'] },
            { id: '5', name: 'Tom Brown', email: 'tom@example.com', role: 'Editor', status: 'active', lastActive: '1 hour ago', joined: 'May 2023', avatar: 'TB', permissions: ['content'] },
            { id: '6', name: 'Emily Davis', email: 'emily@example.com', role: 'Viewer', status: 'active', lastActive: '30 min ago', joined: 'Jun 2023', avatar: 'ED', permissions: ['read'] },
          ],
          stats: [
            { label: 'Total Users', value: '1,234', change: '+12%', icon: <Users className="h-5 w-5" /> },
            { label: 'Active Now', value: '856', change: '+8%', icon: <Activity className="h-5 w-5" /> },
            { label: 'Admins', value: '24', change: '+2', icon: <Shield className="h-5 w-5" /> },
            { label: 'New This Month', value: '142', change: '+23%', icon: <TrendingUp className="h-5 w-5" /> },
          ],
        };
      case 'crm':
        return {
          ...baseProps,
          headerTitle: 'CRM Dashboard',
          pageTitle: 'Customer Relationship Management',
          pageDescription: 'Manage contacts, deals, and customer relationships',
          breadcrumbs: [
            { label: 'CRM', href: '#' },
            { label: 'Dashboard' },
          ],
          contacts: [
            { id: '1', name: 'John Smith', company: 'Tech Corp', email: 'john@techcorp.com', phone: '+1 234-567-8900', status: 'customer', value: 50000, lastContact: '2 days ago', avatar: 'JS', tags: ['Enterprise', 'High Value'] },
            { id: '2', name: 'Sarah Johnson', company: 'Design Studio', email: 'sarah@design.com', phone: '+1 234-567-8901', status: 'lead', value: 25000, lastContact: '1 week ago', avatar: 'SJ', tags: ['Creative', 'SMB'] },
            { id: '3', name: 'Mike Davis', company: 'Global Inc', email: 'mike@global.com', phone: '+1 234-567-8902', status: 'partner', value: 100000, lastContact: '1 day ago', avatar: 'MD', tags: ['Enterprise', 'Partner'] },
            { id: '4', name: 'Lisa Anderson', company: 'StartupXYZ', email: 'lisa@startup.com', phone: '+1 234-567-8903', status: 'lead', value: 15000, lastContact: '3 days ago', avatar: 'LA', tags: ['Startup', 'Tech'] },
            { id: '5', name: 'Robert Taylor', company: 'Finance Co', email: 'robert@finance.com', phone: '+1 234-567-8904', status: 'customer', value: 35000, lastContact: '5 days ago', avatar: 'RT', tags: ['Finance', 'Medium Value'] },
            { id: '6', name: 'Amy Chen', company: 'Retail Plus', email: 'amy@retail.com', phone: '+1 234-567-8905', status: 'prospect', value: 12000, lastContact: '1 week ago', avatar: 'AC', tags: ['Retail', 'SMB'] },
          ],
          deals: [
            { id: '1', name: 'Enterprise License', company: 'Tech Corp', value: 50000, stage: 'negotiation', probability: 75, closeDate: '2024-02-15', owner: 'John Doe', daysOpen: 45 },
            { id: '2', name: 'Annual Subscription', company: 'Design Studio', value: 25000, stage: 'proposal', probability: 50, closeDate: '2024-02-20', owner: 'Jane Smith', daysOpen: 30 },
            { id: '3', name: 'Custom Integration', company: 'Global Inc', value: 75000, stage: 'qualified', probability: 60, closeDate: '2024-03-01', owner: 'Mike Johnson', daysOpen: 15 },
            { id: '4', name: 'Starter Package', company: 'StartupXYZ', value: 12000, stage: 'prospecting', probability: 30, closeDate: '2024-02-25', owner: 'Sarah Wilson', daysOpen: 8 },
            { id: '5', name: 'Professional Plan', company: 'Finance Co', value: 35000, stage: 'negotiation', probability: 80, closeDate: '2024-02-18', owner: 'John Doe', daysOpen: 60 },
          ],
          metrics: [
            { label: 'Total Revenue', value: '$2.4M', change: '+18%', icon: <DollarSign className="h-5 w-5" /> },
            { label: 'Active Deals', value: '24', change: '+5', icon: <TrendingUp className="h-5 w-5" /> },
            { label: 'Win Rate', value: '68%', change: '+5%', icon: <Target className="h-5 w-5" /> },
            { label: 'Avg. Deal Size', value: '$42K', change: '+12%', icon: <BarChart3 className="h-5 w-5" /> },
          ],
        };
      case 'analytics-dashboard':
        return {
          ...baseProps,
          headerTitle: 'Analytics Dashboard',
          pageTitle: 'Business Analytics',
          pageDescription: 'Comprehensive analytics and performance metrics',
          breadcrumbs: [
            { label: 'Analytics', href: '#' },
            { label: 'Dashboard' },
          ],
          metrics: [
            { id: '1', label: 'Total Revenue', value: '$124,563', change: 12.5, trend: 'up', icon: <DollarSign className="h-5 w-5" />, detail: 'vs last month' },
            { id: '2', label: 'Active Users', value: '8,942', change: 8.2, trend: 'up', icon: <Users className="h-5 w-5" />, detail: '23% increase' },
            { id: '3', label: 'Total Orders', value: '1,423', change: -5.1, trend: 'down', icon: <ShoppingCart className="h-5 w-5" />, detail: 'vs last month' },
            { id: '4', label: 'Conversion Rate', value: '3.24%', change: 2.4, trend: 'up', icon: <TrendingUp className="h-5 w-5" />, detail: '0.08% increase' },
            { id: '5', label: 'Page Views', value: '145.2K', change: 15.3, trend: 'up', icon: <Eye className="h-5 w-5" />, detail: 'vs last month' },
            { id: '6', label: 'Bounce Rate', value: '32.5%', change: -3.2, trend: 'down', icon: <Activity className="h-5 w-5" />, detail: 'improvement' },
          ],
          topPages: [
            { path: '/dashboard', views: 12450, bounceRate: 28.5, avgTime: '3m 24s' },
            { path: '/products', views: 8920, bounceRate: 35.2, avgTime: '2m 15s' },
            { path: '/pricing', views: 6750, bounceRate: 42.1, avgTime: '1m 45s' },
            { path: '/about', views: 5430, bounceRate: 38.9, avgTime: '2m 10s' },
          ],
          trafficSources: [
            { source: 'Organic Search', visitors: 45230, percentage: 42.5, change: 12.3 },
            { source: 'Direct', visitors: 28940, percentage: 27.2, change: 5.1 },
            { source: 'Social Media', visitors: 18920, percentage: 17.8, change: 18.7 },
            { source: 'Referral', visitors: 9810, percentage: 9.2, change: -2.4 },
            { source: 'Email', visitors: 3450, percentage: 3.3, change: 8.9 },
          ],
        };
      case 'file-manager':
        return {
          ...baseProps,
          headerTitle: 'File Manager',
          pageTitle: 'File Manager',
          pageDescription: 'Organize and manage your files and folders',
          breadcrumbs: [
            { label: 'Files', href: '#' },
            { label: 'All Files' },
          ],
          files: [
            { id: '1', name: 'Documents', type: 'folder', modified: '2 days ago', items: 24, owner: 'You' },
            { id: '2', name: 'Images', type: 'folder', modified: '1 week ago', items: 156, owner: 'Team' },
            { id: '3', name: 'Videos', type: 'folder', modified: '3 days ago', items: 12, owner: 'You' },
            { id: '4', name: 'Design Assets', type: 'folder', modified: '5 days ago', items: 89, owner: 'Design Team' },
            { id: '5', name: 'Projects', type: 'folder', modified: '1 day ago', items: 8, owner: 'You' },
            { id: '6', name: 'project-proposal.pdf', type: 'file', fileType: 'document', size: '2.4 MB', modified: '1 hour ago', starred: true, owner: 'John Doe', shared: true },
            { id: '7', name: 'screenshot.png', type: 'file', fileType: 'image', size: '1.2 MB', modified: '3 hours ago', owner: 'You' },
            { id: '8', name: 'presentation.pptx', type: 'file', fileType: 'document', size: '5.8 MB', modified: 'Yesterday', shared: true, owner: 'Jane Smith' },
            { id: '9', name: 'video-tutorial.mp4', type: 'file', fileType: 'video', size: '125 MB', modified: '2 days ago', owner: 'You' },
            { id: '10', name: 'database-backup.sql', type: 'file', fileType: 'code', size: '45.2 MB', modified: '3 days ago', owner: 'System' },
            { id: '11', name: 'logo-design.ai', type: 'file', fileType: 'image', size: '8.7 MB', modified: '1 week ago', starred: true, owner: 'Design Team' },
            { id: '12', name: 'quarterly-report.xlsx', type: 'file', fileType: 'document', size: '3.1 MB', modified: '4 days ago', shared: true, owner: 'Finance Team' },
            { id: '13', name: 'meeting-notes.md', type: 'file', fileType: 'document', size: '124 KB', modified: '5 hours ago', owner: 'You' },
            { id: '14', name: 'brand-guidelines.pdf', type: 'file', fileType: 'document', size: '15.3 MB', modified: '1 week ago', starred: true, shared: true, owner: 'Marketing' },
            { id: '15', name: 'app-icon.svg', type: 'file', fileType: 'image', size: '234 KB', modified: '2 days ago', owner: 'Design Team' },
          ],
          recentFiles: [
            { id: '6', name: 'project-proposal.pdf', type: 'file', fileType: 'document', size: '2.4 MB', modified: '1 hour ago' },
            { id: '7', name: 'screenshot.png', type: 'file', fileType: 'image', size: '1.2 MB', modified: '3 hours ago' },
            { id: '13', name: 'meeting-notes.md', type: 'file', fileType: 'document', size: '124 KB', modified: '5 hours ago' },
            { id: '8', name: 'presentation.pptx', type: 'file', fileType: 'document', size: '5.8 MB', modified: 'Yesterday' },
          ],
          storageStats: {
            used: 456.8,
            total: 1000,
            percentage: 45.68,
            breakdown: [
              { type: 'Documents', size: 234.5, percentage: 51.3 },
              { type: 'Images', size: 156.2, percentage: 34.2 },
              { type: 'Videos', size: 45.8, percentage: 10.0 },
              { type: 'Other', size: 20.3, percentage: 4.5 },
            ],
          },
        };
      case 'saas-landing':
        return {
          ...baseProps,
          headerTitle: 'SaaS Platform',
          sidebarItems,
          hero: {
            title: 'Build Your Dream SaaS Platform',
            subtitle: 'Everything you need to launch, grow, and scale your SaaS business',
            description: 'Complete SaaS starter kit with authentication, billing, analytics, and more. Get started in minutes, not months.',
            ctaPrimary: 'Start Free Trial',
            ctaSecondary: 'Watch Demo',
            features: [
              { icon: <Zap className="h-5 w-5" />, text: 'Deploy in minutes' },
              { icon: <Shield className="h-5 w-5" />, text: 'Enterprise security' },
              { icon: <TrendingUp className="h-5 w-5" />, text: 'Scale infinitely' },
            ],
          },
          features: [
            {
              title: 'Authentication & User Management',
              description: 'Complete user authentication system with email verification, password reset, and social login support.',
              icon: <Shield className="h-6 w-6" />,
            },
            {
              title: 'Subscription & Billing',
              description: 'Flexible billing system with multiple plans, payment processing, and invoice management.',
              icon: <CreditCard className="h-6 w-6" />,
            },
            {
              title: 'Analytics Dashboard',
              description: 'Comprehensive analytics with real-time metrics, custom reports, and data visualization.',
              icon: <BarChart3 className="h-6 w-6" />,
            },
            {
              title: 'Multi-tenancy Support',
              description: 'Built-in multi-tenancy architecture for SaaS applications serving multiple organizations.',
              icon: <Database className="h-6 w-6" />,
            },
            {
              title: 'API & Webhooks',
              description: 'RESTful API with webhook support for integrations and custom extensions.',
              icon: <Cloud className="h-6 w-6" />,
            },
            {
              title: 'Admin Dashboard',
              description: 'Powerful admin panel for managing users, subscriptions, settings, and more.',
              icon: <Settings className="h-6 w-6" />,
            },
          ],
          pricing: [
            {
              name: 'Starter',
              price: '$29',
              period: '/month',
              description: 'Perfect for small teams getting started',
              features: ['Up to 5 users', '10GB storage', 'Basic analytics', 'Email support'],
              popular: false,
            },
            {
              name: 'Professional',
              price: '$99',
              period: '/month',
              description: 'For growing businesses',
              features: ['Up to 25 users', '100GB storage', 'Advanced analytics', 'Priority support', 'Custom integrations'],
              popular: true,
            },
            {
              name: 'Enterprise',
              price: 'Custom',
              period: '',
              description: 'For large organizations',
              features: ['Unlimited users', 'Unlimited storage', 'Custom analytics', 'Dedicated support', 'SLA guarantee', 'Custom development'],
              popular: false,
            },
          ],
          testimonials: [
            {
              quote: 'This platform saved us months of development time. The code quality is excellent and the documentation is thorough.',
              author: 'Sarah Johnson',
              role: 'CTO, TechCorp',
              avatar: 'SJ',
            },
            {
              quote: 'We launched our SaaS product in just 2 weeks using this starter kit. Highly recommended!',
              author: 'Mike Davis',
              role: 'Founder, StartupXYZ',
              avatar: 'MD',
            },
            {
              quote: 'The multi-tenancy architecture and billing system are exactly what we needed. Great value!',
              author: 'Emily Chen',
              role: 'Product Manager, EnterpriseCo',
              avatar: 'EC',
            },
          ],
          stats: [
            { label: 'Active Users', value: '50K+' },
            { label: 'Deployments', value: '10K+' },
            { label: 'Uptime', value: '99.9%' },
            { label: 'Support Response', value: '< 1hr' },
          ],
        };
      case 'company-portfolio':
        return {
          ...baseProps,
          headerTitle: 'Acme Studio',
          companyName: 'Acme Studio',
          tagline: 'Designing and building modern digital products.',
          about: {
            heading: 'Who we are',
            description:
              'Acme Studio is a product design and engineering partner. We help startups and enterprises ship accessible, theme‑aware, and performant apps across web and mobile. Our teams blend discovery, UX/UI, and full‑stack development with a practical focus on outcomes.',
            highlights: [
              '10+ years building SaaS, FinTech, GovTech',
              'Design systems and WCAG‑aware UI',
              'Secure APIs, data models, and deployments',
            ],
          },
          values: [
            { title: 'Quality', description: 'We sweat the details and ship confidently.' },
            { title: 'Velocity', description: 'Lean squads, short cycles, measurable progress.' },
            { title: 'Trust', description: 'Clear communication and predictable delivery.' },
          ],
          stats: [
            { label: 'Years', value: '10+', detail: 'In business' },
            { label: 'Projects', value: '120+', detail: 'Delivered' },
            { label: 'Clients', value: '100+', detail: 'Worldwide' },
            { label: 'Uptime', value: '99.9%', detail: 'Production' },
          ],
          clients: [
            { name: 'TechCorp' },
            { name: 'FinHub' },
            { name: 'GovSuite' },
            { name: 'RetailX' },
            { name: 'Healthio' },
          ],
          techStack: [
            { name: 'Next.js' },
            { name: 'Node.js' },
            { name: 'TypeScript' },
            { name: 'PostgreSQL' },
            { name: 'TailwindCSS' },
            { name: 'AWS' },
          ],
          certifications: [
            { name: 'ISO-ready process' },
            { name: 'WCAG-aware UI' },
            { name: 'Security-first reviews' },
          ],
          services: [
            { id: 's1', title: 'Product Design', description: 'Research, UX, UI, and design systems' },
            { id: 's2', title: 'Web Applications', description: 'Next.js, Node.js, secure and scalable' },
            { id: 's3', title: 'Mobile Apps', description: 'React Native for iOS and Android' },
            { id: 's4', title: 'Data & Analytics', description: 'Dashboards, metrics, and insights' },
          ],
          portfolio: [
            { id: 'p1', title: 'Analytics SaaS', subtitle: 'Web', description: 'Real‑time KPIs and exports', tags: ['Next.js', 'Postgres'], link: '#' },
            { id: 'p2', title: 'FinTech App', subtitle: 'Mobile', description: 'Secure payments and KYC', tags: ['React Native', 'Stripe'], link: '#' },
            { id: 'p3', title: 'Gov Services', subtitle: 'Web', description: 'Accessible multilingual portal', tags: ['Next.js', 'WCAG2'], link: '#' },
          ],
          team: [
            { id: 't1', name: 'John Doe', role: 'CEO', initials: 'JD' },
            { id: 't2', name: 'Jane Smith', role: 'Design Lead', initials: 'JS' },
            { id: 't3', name: 'Mike Johnson', role: 'Engineering Lead', initials: 'MJ' },
            { id: 't4', name: 'Emily Davis', role: 'Product Manager', initials: 'ED' },
          ],
          testimonials: [
            { id: 'ts1', quote: 'Outstanding partner—on time and high quality.', author: 'Sarah Wilson', role: 'VP Product' },
          ],
          locations: [
            { city: 'Kathmandu', country: 'Nepal', phone: '+977-1-555-5555', email: 'hello@acmestudio.com' },
            { city: 'Remote', country: 'Global', email: 'remote@acmestudio.com' },
          ],
          faqs: [
            { q: 'What services do you offer?', a: 'Discovery, UX/UI, design systems, full‑stack development, QA, and delivery.' },
            { q: 'How do we start?', a: 'Share your goals; we align on scope/timeline and propose a plan.' },
            { q: 'What engagement models?', a: 'Fixed‑scope, time & materials, or dedicated team.' },
          ],
          contactCta: {
            heading: 'Have a project in mind?',
            subheading: 'We’d love to hear about your goals.',
            buttonText: 'Contact Us',
          },
        };
      case 'settings-center':
        return {
          ...baseProps,
          headerTitle: 'Settings',
          sidebarItems,
          pageTitle: 'Settings',
          pageDescription: 'Manage your account settings and preferences',
          breadcrumbs: [
            { label: 'Settings', href: '#' },
          ],
          categories: [
            {
              id: 'general',
              label: 'General',
              icon: <Settings className="h-4 w-4" />,
              sections: [
                {
                  id: 'profile',
                  label: 'Profile',
                  description: 'Manage your personal information and account details',
                  items: [
                    {
                      id: 'name',
                      label: 'Full Name',
                      description: 'Your display name as shown to other users',
                      value: <span className="text-sm font-medium text-gray-900 dark:text-gray-100">John Doe</span>,
                      action: <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Edit</button>,
                    },
                    {
                      id: 'email',
                      label: 'Email Address',
                      description: 'The email address associated with your account',
                      value: <span className="text-sm font-medium text-gray-900 dark:text-gray-100">john.doe@example.com</span>,
                      action: <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Change</button>,
                    },
                    {
                      id: 'bio',
                      label: 'Bio',
                      description: 'A short description about yourself',
                      value: <span className="text-sm text-gray-600 dark:text-gray-400">Software engineer passionate about building great products</span>,
                      action: <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Edit</button>,
                    },
                  ],
                },
                {
                  id: 'preferences',
                  label: 'Preferences',
                  description: 'Customize your application preferences',
                  items: [
                    {
                      id: 'theme',
                      label: 'Theme',
                      description: 'Choose your preferred color scheme',
                      value: (
                        <select className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100">
                          <option>System</option>
                          <option>Light</option>
                          <option>Dark</option>
                        </select>
                      ),
                    },
                    {
                      id: 'language',
                      label: 'Language',
                      description: 'Select your preferred language',
                      value: (
                        <select className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100">
                          <option>English</option>
                          <option>Spanish</option>
                          <option>French</option>
                          <option>German</option>
                        </select>
                      ),
                    },
                    {
                      id: 'timezone',
                      label: 'Timezone',
                      description: 'Your local timezone',
                      value: <span className="text-sm text-gray-600 dark:text-gray-400">UTC-5 (Eastern Time)</span>,
                      action: <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Change</button>,
                    },
                  ],
                },
              ],
            },
            {
              id: 'security',
              label: 'Security',
              icon: <Shield className="h-4 w-4" />,
              count: 3,
              sections: [
                {
                  id: 'authentication',
                  label: 'Authentication',
                  description: 'Manage your login and security settings',
                  items: [
                    {
                      id: 'password',
                      label: 'Password',
                      description: 'Last changed 30 days ago',
                      action: <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">Change Password</button>,
                    },
                    {
                      id: '2fa',
                      label: 'Two-Factor Authentication',
                      description: 'Add an extra layer of security to your account',
                      value: (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-red-600 dark:text-red-400">Disabled</span>
                          <button className="px-4 py-2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-200 text-sm font-medium">Enable 2FA</button>
                        </div>
                      ),
                    },
                    {
                      id: 'sessions',
                      label: 'Active Sessions',
                      description: 'Manage your active login sessions',
                      action: <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Manage Sessions</button>,
                    },
                  ],
                },
              ],
            },
            {
              id: 'notifications',
              label: 'Notifications',
              icon: <Bell className="h-4 w-4" />,
              count: 5,
              sections: [
                {
                  id: 'email',
                  label: 'Email Notifications',
                  description: 'Control which emails you receive',
                  items: [
                    {
                      id: 'newsletter',
                      label: 'Marketing Emails',
                      description: 'Receive product updates and promotional emails',
                      value: (
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" defaultChecked />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      ),
                    },
                    {
                      id: 'security',
                      label: 'Security Alerts',
                      description: 'Get notified about important security events',
                      value: (
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" defaultChecked />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      ),
                    },
                    {
                      id: 'updates',
                      label: 'Product Updates',
                      description: 'Receive notifications about new features',
                      value: (
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      ),
                    },
                  ],
                },
              ],
            },
            {
              id: 'billing',
              label: 'Billing',
              icon: <CreditCard className="h-4 w-4" />,
              sections: [
                {
                  id: 'subscription',
                  label: 'Subscription',
                  description: 'Manage your subscription and billing information',
                  items: [
                    {
                      id: 'plan',
                      label: 'Current Plan',
                      description: 'Professional Plan - $99/month',
                      action: <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">Upgrade Plan</button>,
                    },
                    {
                      id: 'payment',
                      label: 'Payment Method',
                      description: '•••• •••• •••• 4242',
                      action: <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Update</button>,
                    },
                    {
                      id: 'invoice',
                      label: 'Billing History',
                      description: 'View and download your invoices',
                      action: <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">View Invoices</button>,
                    },
                  ],
                },
              ],
            },
            {
              id: 'integrations',
              label: 'Integrations',
              icon: <Cloud className="h-4 w-4" />,
              count: 8,
              sections: [
                {
                  id: 'connected',
                  label: 'Connected Services',
                  description: 'Manage your third-party integrations',
                  items: [
                    {
                      id: 'stripe',
                      label: 'Stripe',
                      description: 'Payment processing',
                      value: <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded text-xs font-medium">Connected</span>,
                      action: <button className="text-sm text-red-600 dark:text-red-400 hover:underline">Disconnect</button>,
                    },
                    {
                      id: 'slack',
                      label: 'Slack',
                      description: 'Team communication',
                      value: <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded text-xs font-medium">Connected</span>,
                      action: <button className="text-sm text-red-600 dark:text-red-400 hover:underline">Disconnect</button>,
                    },
                    {
                      id: 'github',
                      label: 'GitHub',
                      description: 'Code repository',
                      value: <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded text-xs font-medium">Not Connected</span>,
                      action: <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Connect</button>,
                    },
                  ],
                },
              ],
            },
            {
              id: 'advanced',
              label: 'Advanced',
              icon: <Settings className="h-4 w-4" />,
              sections: [
                {
                  id: 'api',
                  label: 'API & Webhooks',
                  description: 'Configure API access and webhook endpoints',
                  items: [
                    {
                      id: 'api-key',
                      label: 'API Key',
                      description: 'Your API key for programmatic access',
                      value: <span className="text-xs font-mono text-gray-600 dark:text-gray-400">sk_live_••••••••••••••••</span>,
                      action: <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Regenerate</button>,
                    },
                    {
                      id: 'webhooks',
                      label: 'Webhooks',
                      description: 'Manage your webhook endpoints',
                      action: <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Configure</button>,
                    },
                  ],
                },
              ],
            },
          ],
          activeCategory: 'general',
        };
      case 'data-grid':
        return {
          ...baseProps,
          headerTitle: 'Data Grid',
          pageTitle: 'Products',
          pageDescription: 'Manage your product catalog with advanced filtering and bulk actions',
          breadcrumbs: [
            { label: 'Products', href: '#' },
            { label: 'All Products' },
          ],
          columns: [
            { 
              key: 'name', 
              label: 'Product Name', 
              sortable: true, 
              filterable: true,
              render: (value: any) => <span className="font-medium text-gray-900 dark:text-gray-100">{value}</span>
            },
            { 
              key: 'category', 
              label: 'Category', 
              sortable: true, 
              filterable: true,
              render: (value: any) => (
                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded text-xs font-medium">
                  {value}
                </span>
              )
            },
            { 
              key: 'price', 
              label: 'Price', 
              sortable: true,
              render: (value: any) => <span className="font-semibold text-gray-900 dark:text-gray-100">{value}</span>
            },
            { 
              key: 'stock', 
              label: 'Stock', 
              sortable: true,
              render: (value: any) => (
                <span className={`font-medium ${
                  value === 0 ? 'text-red-600 dark:text-red-400' :
                  value < 25 ? 'text-orange-600 dark:text-orange-400' :
                  'text-green-600 dark:text-green-400'
                }`}>
                  {value}
                </span>
              )
            },
            { 
              key: 'status', 
              label: 'Status', 
              sortable: true, 
              filterable: true,
              render: (value: any) => (
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  value === 'Active' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                  value === 'Out of Stock' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                  'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400'
                }`}>
                  {value}
                </span>
              )
            },
            { 
              key: 'created', 
              label: 'Created', 
              sortable: true,
              render: (value: any) => <span className="text-sm text-gray-600 dark:text-gray-400">{value}</span>
            },
          ],
          rows: [
            { id: '1', name: 'Wireless Headphones', category: 'Electronics', price: '$89.99', stock: 124, status: 'Active', created: '2024-01-15' },
            { id: '2', name: 'Smart Watch Pro', category: 'Electronics', price: '$299.99', stock: 45, status: 'Active', created: '2024-01-20' },
            { id: '3', name: 'USB-C Cable', category: 'Accessories', price: '$19.99', stock: 0, status: 'Out of Stock', created: '2024-01-10' },
            { id: '4', name: 'Laptop Stand', category: 'Accessories', price: '$49.99', stock: 78, status: 'Active', created: '2024-01-18' },
            { id: '5', name: 'Mechanical Keyboard', category: 'Electronics', price: '$129.99', stock: 32, status: 'Active', created: '2024-01-22' },
            { id: '6', name: 'Wireless Mouse', category: 'Accessories', price: '$39.99', stock: 156, status: 'Active', created: '2024-01-12' },
            { id: '7', name: 'Monitor Stand', category: 'Accessories', price: '$29.99', stock: 89, status: 'Active', created: '2024-01-16' },
            { id: '8', name: 'Webcam HD', category: 'Electronics', price: '$79.99', stock: 23, status: 'Low Stock', created: '2024-01-19' },
            { id: '9', name: 'Desk Lamp', category: 'Office', price: '$59.99', stock: 67, status: 'Active', created: '2024-01-14' },
            { id: '10', name: 'Cable Organizer', category: 'Accessories', price: '$12.99', stock: 234, status: 'Active', created: '2024-01-11' },
            { id: '11', name: 'USB Hub', category: 'Accessories', price: '$34.99', stock: 98, status: 'Active', created: '2024-01-17' },
            { id: '12', name: 'Monitor 27"', category: 'Electronics', price: '$399.99', stock: 12, status: 'Low Stock', created: '2024-01-21' },
          ],
          pagination: {
            page: 1,
            pageSize: 10,
            total: 12,
          },
          selection: {
            enabled: true,
            selectedRows: [],
          },
          bulkActions: [
            { label: 'Delete Selected', action: () => {}, variant: 'danger' as const, icon: <AlertCircle className="h-4 w-4" /> },
            { label: 'Export Selected', action: () => {}, icon: <Download className="h-4 w-4" /> },
            { label: 'Update Status', action: () => {}, icon: <Settings className="h-4 w-4" /> },
          ],
          filters: [
            {
              key: 'category',
              label: 'Category',
              type: 'select',
              options: [
                { label: 'All Categories', value: '' },
                { label: 'Electronics', value: 'Electronics' },
                { label: 'Accessories', value: 'Accessories' },
                { label: 'Office', value: 'Office' },
              ],
            },
            {
              key: 'status',
              label: 'Status',
              type: 'select',
              options: [
                { label: 'All Status', value: '' },
                { label: 'Active', value: 'Active' },
                { label: 'Out of Stock', value: 'Out of Stock' },
                { label: 'Low Stock', value: 'Low Stock' },
              ],
            },
            {
              key: 'search',
              label: 'Search',
              type: 'text',
            },
          ],
        };
      default:
        return baseProps;
    }
  };

  const [showThumbnails, setShowThumbnails] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [enableResponsivePreview, setEnableResponsivePreview] = useState(false);

  const layoutContent = (
    <div data-layout-container className="h-screen">
      <LayoutRenderer {...getLayoutProps()}>
        <DemoContent />
      </LayoutRenderer>
    </div>
  );

  return (
    <>
      {enableResponsivePreview ? (
        <ResponsivePreview>
          {layoutContent}
        </ResponsivePreview>
      ) : (
        layoutContent
      )}
      
      {/* Main Controls Panel */}
      <LayoutControls />
      
      {/* Layout History (Undo/Redo) */}
      <div className="fixed top-4 left-4 z-30">
        <LayoutHistory />
      </div>
      
      {/* Layout Exporter */}
      <div className="fixed top-4 right-4 z-30">
        <LayoutExporter />
      </div>
      
      {/* Responsive Preview Toggle */}
      <button
        onClick={() => setEnableResponsivePreview(!enableResponsivePreview)}
        className="fixed bottom-20 right-4 z-30 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
        title="Toggle Responsive Preview"
      >
        <Eye className="h-5 w-5" />
      </button>
      
      {/* Layout Comparison Toggle */}
      <button
        onClick={() => setShowComparison(!showComparison)}
        className="fixed bottom-32 right-4 z-30 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
        title="Compare Layouts"
      >
        <Layout className="h-5 w-5" />
      </button>
      
      {/* Thumbnails Toggle */}
      <button
        onClick={() => setShowThumbnails(!showThumbnails)}
        className="fixed bottom-44 right-4 z-30 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
        title="Show Layout Thumbnails"
      >
        <Layout className="h-5 w-5" />
      </button>
      
      {/* Advanced Controls Toggle */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="fixed bottom-56 right-4 z-30 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
        title="Advanced Controls"
      >
        <Settings className="h-5 w-5" />
      </button>
      
      {/* Layout Comparison Modal */}
      {showComparison && (
        <LayoutComparison onClose={() => setShowComparison(false)} />
      )}
      
      {/* Thumbnails Modal */}
      {showThumbnails && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                All Layouts
              </h2>
              <button
                onClick={() => setShowThumbnails(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <LayoutThumbnails onSelect={() => setShowThumbnails(false)} />
            </div>
          </div>
        </div>
      )}
      
      {/* Advanced Controls Panel */}
      {showAdvanced && (
        <div className="fixed bottom-4 left-4 z-30 w-80 max-h-[60vh] overflow-y-auto">
          <div className="space-y-4">
            <AdvancedControls />
            <LayoutPresets />
          </div>
        </div>
      )}
      
      {/* Global Features - Floating Buttons */}
      <KeyboardShortcuts />
      <PerformanceMetrics />
      <CustomCSSEditor />
      <AccessibilityChecker />
      <LayoutFavorites />
      <LayoutCodeGenerator />
      <ConfigImporter />
      <QuickActions />
      
      {/* Layout Comparison - Already handled above in modal */}
    </>
  );
};

export default function LayoutDemoPage() {
  // Load config from URL if present
  const [initialConfig, setInitialConfig] = React.useState<any>(undefined);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const configParam = params.get('config');
      if (configParam) {
        try {
          const decoded = JSON.parse(atob(configParam));
          setInitialConfig(decoded);
        } catch (error) {
          console.error('Failed to parse config from URL:', error);
        }
      }
    }
  }, []);

  return (
    <LayoutProvider initialConfig={initialConfig}>
      <LayoutDemoContent />
    </LayoutProvider>
  );
}
