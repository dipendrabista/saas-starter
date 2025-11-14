/**
 * UI Components Demo Page
 * 
 * Comprehensive showcase of all UI components
 */

'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { useTheme } from '@/hooks/useTheme';
import { colorSchemes, type ColorScheme } from '@/components/common/ColorPicker';
import {
  GenericDataTable,
  GenericCard,
  GenericButton,
  GenericModal,
  GenericInput,
  GenericSelect,
  GenericBadge,
  GenericLoading,
  GenericTabs,
  GenericAlert,
  GenericTooltip,
  GenericProgress,
  GenericTextarea,
  GenericCheckbox,
  GenericRadio,
  GenericSwitch,
  GenericDatePicker,
  GenericMultiSelect,
  GenericSlider,
  GenericRating,
  GenericToggle,
  GenericFileUpload,
  GenericPasswordInput,
  GenericSearchInput,
  GenericColorPicker,
  GenericTimePicker,
  GenericChart,
  GenericPagination,
  GenericBreadcrumb,
  GenericCarousel,
  GenericTimeline,
  GenericKanban,
  GenericWizard,
  GenericCalendar,
  GenericDropdown,
  GenericPopover,
  GenericSheet,
  GenericDrawer,
  GenericCommand,
  GenericAccordion,
  GenericMenu,
  GenericStepper,
  GenericCounter,
  GenericRange,
  GenericKnob,
  GenericJoystick,
  GenericSegmentedControl,
  GenericToggleGroup,
  GenericToast,
  GenericSnackbar,
  GenericBanner,
  GenericCallout,
  GenericStatusIndicator,
  GenericLoadingSpinner,
  GenericProgressRing,
  GenericEmptyState,
  GenericContainer,
  GenericHeader,
  GenericFooter,
  GenericNavbar,
  GenericLayout,
  GenericSplitPane,
  GenericStack,
  GenericFlex,
  GenericTour,
  GenericOnboarding,
  GenericWalkthrough,
  GenericTutorial,
  GenericHelp,
  GenericFAQ,
  GenericSupport,
  type Column,
  type SelectOption,
  type TabItem,
  type MultiSelectOption,
  type DropdownOption,
  type CommandItem,
  type AccordionItem,
  type MenuItem,
  type StepperStep,
  type SegmentedOption,
  type ToggleOption,
  type ToastItem,
  type SnackbarItem,
  type FooterLink,
  type FooterSection,
  type NavbarLink,
  type NavbarBrand,
  type TourStep,
  type OnboardingStep,
  type WalkthroughStep,
  type TutorialStep,
  type HelpSection,
  type HelpContact,
  type FAQItem,
  type SupportTicket
} from '@/components';
import { 
  Calendar,
  CalendarIcon,
  Clock,
  Users,
  Settings,
  Plus,
  Edit,
  Trash2,
  Download,
  Upload,
  Search,
  Filter,
  BarChart3,
  PieChart,
  TrendingUp,
  Activity,
  Zap,
  Shield,
  Globe,
  Building,
  Brain,
  Cloud,
  Database,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  MapPin,
  FileText,
  Image,
  ChevronLeft,
  ChevronRight,
  Grid,
  MousePointer,
  Compass,
  HelpCircle,
  Link,
  Share2,
  Copy,
  Archive,
  Star,
  Heart,
  ThumbsUp,
  Eye,
  EyeOff,
  Play,
  Pause,
  Square,
  RefreshCw,
  RotateCcw,
  Maximize,
  Minimize,
  Move,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Layout,
  Navigation,
  Bell,
  CheckCircle,
  AlertCircle,
  Info,
  CheckSquare,
  Video,
  Smartphone,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  X,
  Menu,
  Home,
  User,
  LogOut,
  Sun,
  Moon,
  Monitor,
  Palette,
  Check
} from 'lucide-react';

export default function UIComponentsDemo() {
  const [activeTab, setActiveTab] = useState('overview');
  const { theme, setTheme, colorScheme, setColorScheme, mounted } = useTheme();
  const [modalOpen, setModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [selectValue, setSelectValue] = useState('');
  const [multiSelectValue, setMultiSelectValue] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<React.Key[]>([]);
  const [counterValue, setCounterValue] = useState(0);
  const [rangeValue, setRangeValue] = useState(50);
  const [knobValue, setKnobValue] = useState(0);
  const [joystickValue, setJoystickValue] = useState({ x: 0, y: 0 });
  const [segmentedValue, setSegmentedValue] = useState('option1');
  const [toggleGroupValue, setToggleGroupValue] = useState<string[]>([]);
  const [stepperValue, setStepperValue] = useState(0);
  const [accordionValue, setAccordionValue] = useState<string[]>([]);
  const [commandValue, setCommandValue] = useState('');
  const [menuValue, setMenuValue] = useState('');
  const [dropdownValue, setDropdownValue] = useState('');
  const [popoverValue, setPopoverValue] = useState(false);
  const [sheetValue, setSheetValue] = useState(false);
  const [drawerValue, setDrawerValue] = useState(false);
  const [toastValue, setToastValue] = useState<ToastItem[]>([]);
  const [snackbarValue, setSnackbarValue] = useState<SnackbarItem[]>([]);
  const [bannerValue, setBannerValue] = useState(false);
  const [calloutValue, setCalloutValue] = useState(false);
  const [statusValue, setStatusValue] = useState<'success' | 'error' | 'warning' | 'info' | 'pending' | 'paused'>('success');
  const [loadingValue, setLoadingValue] = useState(false);
  const [progressRingValue, setProgressRingValue] = useState(75);
  const [emptyStateValue, setEmptyStateValue] = useState(false);
  const [containerValue, setContainerValue] = useState('md');
  const [headerValue, setHeaderValue] = useState(false);
  const [footerValue, setFooterValue] = useState(false);
  const [navbarValue, setNavbarValue] = useState(false);
  const [layoutValue, setLayoutValue] = useState(false);
  const [splitPaneValue, setSplitPaneValue] = useState(50);
  const [stackValue, setStackValue] = useState('row');
  const [flexValue, setFlexValue] = useState('row');
  const [tourValue, setTourValue] = useState(false);
  const [onboardingValue, setOnboardingValue] = useState(false);
  const [walkthroughValue, setWalkthroughValue] = useState(false);
  const [tutorialValue, setTutorialValue] = useState(false);
  const [helpValue, setHelpValue] = useState(false);
  const [faqValue, setFAQValue] = useState(false);
  const [supportValue, setSupportValue] = useState(false);
  const [toastItems, setToastItems] = useState([
    { id: '1', title: 'Success', description: 'Operation completed successfully', type: 'success' as const },
    { id: '2', title: 'Error', description: 'Something went wrong', type: 'error' as const }
  ]);
  const [snackbarItems, setSnackbarItems] = useState([
    { id: '1', message: 'This is a snackbar message', type: 'info' as const },
    { id: '2', message: 'Another snackbar', type: 'success' as const }
  ]);
  const [faqItems, setFAQItems] = useState([
    { id: '1', question: 'How do I get started?', answer: 'Follow our getting started guide', category: 'General', tags: ['getting-started'] },
    { id: '2', question: 'What are the pricing plans?', answer: 'We offer multiple pricing tiers', category: 'Billing', tags: ['pricing', 'billing'] }
  ]);
  const [tabItems, setTabItems] = useState([
    { id: 'tab1', label: 'Tab 1', content: 'Content for tab 1' },
    { id: 'tab2', label: 'Tab 2', content: 'Content for tab 2' },
    { id: 'tab3', label: 'Tab 3', content: 'Content for tab 3' }
  ]);

  // Sample data
  const menuItems = [
    { id: 'home', label: 'Home', href: '#', icon: <Home className="h-4 w-4" /> },
    { id: 'dashboard', label: 'Dashboard', href: '#', icon: <Layout className="h-4 w-4" /> },
    { id: 'settings', label: 'Settings', href: '#', icon: <Settings className="h-4 w-4" /> },
    { id: 'help', label: 'Help', href: '#', icon: <HelpCircle className="h-4 w-4" /> }
  ];

  const tourSteps = [
    { id: 'step1', title: 'Welcome', description: 'This is a tour', content: 'Tour step content' },
    { id: 'step2', title: 'Next Step', description: 'Continue', content: 'Next step content' }
  ];

  const helpSections = [
    { id: 'getting-started', title: 'Getting Started', content: 'Help content' },
    { id: 'features', title: 'Features', content: 'Feature help' }
  ];

  const helpContacts = [
    { id: 'email', name: 'Email', value: 'support@example.com', type: 'email' },
    { id: 'phone', name: 'Phone', value: '+1-555-0123', type: 'phone' }
  ];

  const sampleUsers = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active', lastLogin: '2024-01-15', avatar: 'JD' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Inactive', lastLogin: '2024-01-10', avatar: 'JS' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Moderator', status: 'Active', lastLogin: '2024-01-14', avatar: 'BJ' },
    { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'User', status: 'Pending', lastLogin: '2024-01-12', avatar: 'AB' },
    { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', role: 'Admin', status: 'Active', lastLogin: '2024-01-13', avatar: 'CW' }
  ];

  const columns: Column<typeof sampleUsers[0]>[] = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
            {record.name?.charAt(0) || 'U'}
          </div>
          <div>
            <div className="font-medium text-gray-900">{text}</div>
            <div className="text-sm text-gray-500">{record.email}</div>
          </div>
        </div>
      )
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (text) => (
        <Badge variant={text === 'Admin' ? 'default' : 'secondary'}>
          {text}
        </Badge>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (text) => (
        <Badge variant={text === 'Active' ? 'default' : 'secondary'}>
          {text}
        </Badge>
      )
    },
    {
      title: 'Last Login',
      dataIndex: 'lastLogin',
      key: 'lastLogin'
    }
  ];

  // Theme selection component
  const ThemeSelector = () => {
    if (!mounted) {
      return (
        <div className="mb-8 p-6 bg-white rounded-lg shadow-md border">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
            <div className="flex gap-4">
              <div className="h-10 bg-gray-200 rounded w-24"></div>
              <div className="h-10 bg-gray-200 rounded w-24"></div>
              <div className="h-10 bg-gray-200 rounded w-24"></div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="mb-8 p-6 bg-white rounded-lg shadow-md border">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Theme & Color Selection
        </h3>
        
        {/* Theme Toggle */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Theme Mode</h4>
          <div className="flex gap-2">
            <Button
              variant={theme === 'light' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTheme('light')}
              className="flex items-center gap-2"
            >
              <Sun className="h-4 w-4" />
              Light
            </Button>
            <Button
              variant={theme === 'dark' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTheme('dark')}
              className="flex items-center gap-2"
            >
              <Moon className="h-4 w-4" />
              Dark
            </Button>
            <Button
              variant={theme === 'system' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTheme('system')}
              className="flex items-center gap-2"
            >
              <Monitor className="h-4 w-4" />
              System
            </Button>
          </div>
        </div>

        {/* Color Scheme */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Color Scheme</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {Object.entries(colorSchemes).map(([key, scheme]) => (
              <button
                key={key}
                onClick={() => setColorScheme(key as ColorScheme)}
                className={`p-3 rounded-lg border-2 transition-all flex items-center gap-2 ${
                  colorScheme === key
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div
                  className="h-4 w-4 rounded-full border"
                  style={{
                    backgroundColor: `hsl(${scheme.primary})`,
                  }}
                />
                <span className="text-sm font-medium">{scheme.name}</span>
                {colorScheme === key && (
                  <Check className="h-4 w-4 ml-auto" />
                )}
              </button>
            ))}
          </div>
        </div>
        
        <p className="text-sm text-gray-600 mt-4">
          Select a theme mode and color scheme to see how all components adapt to different styling.
        </p>
      </div>
    );
  };

  // Render functions
  const renderOverview = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">UI Components Library</h1>
        <p className="text-xl text-gray-600 mb-8">
          A comprehensive collection of 50+ reusable, theme-aware UI components
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2">50+ Components</h3>
            <p className="text-gray-600">Data, Form, Interactive, Feedback, Layout, Navigation, User Guidance, and Advanced components</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2">Theme-Aware</h3>
            <p className="text-gray-600">All components integrate seamlessly with your application's theme system</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2">Mobile-Responsive</h3>
            <p className="text-gray-600">Built with mobile-first design principles for all screen sizes</p>
          </div>
        </div>
      </div>
      
      <ThemeSelector />
      
      <div className="bg-gray-900 rounded-lg p-4 text-green-400 font-mono text-sm">
        <div>{'import { GenericDataTable, GenericCard, GenericButton } from \'@/components/ui\';'}</div>
        <div className="mt-2">
          {'<GenericDataTable data={yourData} columns={yourColumns} />'}
        </div>
      </div>
    </div>
  );

  const renderDataComponents = () => (
    <div className="space-y-6">
      <ThemeSelector />
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Data Components</h2>
      
      <GenericCard title="Generic Data Table" description="Advanced data table with sorting, filtering, pagination, and more">
        <GenericDataTable
          data={sampleUsers}
          columns={columns}
          pagination={{
            current: 1,
            pageSize: 5,
            total: sampleUsers.length,
            showSizeChanger: true,
            showQuickJumper: true
          }}
          searchable
          filterable
        />
      </GenericCard>

      <GenericCard title="Generic Card" description="Flexible card component with multiple variants">
        <div className="space-y-4">
          <GenericCard title="Card Title" description="This is a card description">
            <p>Card content goes here</p>
          </GenericCard>
        </div>
      </GenericCard>

      <GenericCard title="Generic Chart" description="Data visualization with multiple chart types">
        <div className="space-y-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Bar Chart</h4>
            <GenericChart
              type="bar"
              data={{
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
                datasets: [{
                  label: 'Sales',
                  data: [65, 59, 80, 81, 56],
                  backgroundColor: 'rgba(59, 130, 246, 0.5)',
                  borderColor: 'rgba(59, 130, 246, 1)',
                  borderWidth: 1,
                }]
              }}
              width={400}
              height={200}
            />
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Line Chart</h4>
            <GenericChart
              type="line"
              data={{
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
                datasets: [{
                  label: 'Revenue',
                  data: [12000, 19000, 15000, 25000, 22000],
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  borderColor: 'rgba(16, 185, 129, 1)',
                  borderWidth: 2,
                  fill: true,
                  tension: 0.4,
                }]
              }}
              width={400}
              height={200}
            />
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Pie Chart</h4>
            <GenericChart
              type="pie"
              data={{
                labels: ['Desktop', 'Mobile', 'Tablet'],
                datasets: [{
                  label: 'Devices',
                  data: [45, 35, 20],
                  backgroundColor: [
                    'rgba(59, 130, 246, 0.5)',
                    'rgba(239, 68, 68, 0.5)',
                    'rgba(16, 185, 129, 0.5)',
                  ],
                  borderColor: [
                    'rgba(59, 130, 246, 1)',
                    'rgba(239, 68, 68, 1)',
                    'rgba(16, 185, 129, 1)',
                  ],
                  borderWidth: 1,
                }]
              }}
              width={300}
              height={200}
            />
          </div>
        </div>
      </GenericCard>

      <GenericCard title="Generic Pagination" description="Navigation component for large datasets">
        <div className="space-y-4">
          <GenericPagination
            currentPage={3}
            totalPages={10}
            totalItems={100}
            itemsPerPage={10}
            onPageChange={(page) => console.log('Page changed:', page)}
            showInfo
            showFirstLast
            showPrevNext
            maxVisiblePages={5}
          />
          
          <GenericPagination
            currentPage={1}
            totalPages={5}
            onPageChange={(page) => console.log('Page changed:', page)}
            variant="outline"
            size="sm"
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Breadcrumb" description="Navigation breadcrumb for hierarchical content">
        <div className="space-y-4">
          <GenericBreadcrumb
            items={[
              { label: 'Dashboard', href: '/dashboard' },
              { label: 'Projects', href: '/projects' },
              { label: 'Project Details', current: true }
            ]}
            showHome
          />
          
          <GenericBreadcrumb
            items={[
              { label: 'Settings', href: '/settings' },
              { label: 'Account', href: '/settings/account' },
              { label: 'Profile', current: true }
            ]}
            variant="minimal"
            size="sm"
          />
        </div>
      </GenericCard>
    </div>
  );

  const renderFormComponents = () => (
    <div className="space-y-6">
      <ThemeSelector />
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Form Components</h2>
      
      <GenericCard title="Generic Input">
        <div className="space-y-4">
          <GenericInput
            placeholder="Enter your name"
            value={inputValue}
            onChange={setInputValue}
          />
          <GenericInput
            placeholder="Disabled input"
            disabled
            defaultValue="This is disabled"
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Select">
        <GenericSelect
          options={[
            { value: 'option1', label: 'Option 1' },
            { value: 'option2', label: 'Option 2' },
            { value: 'option3', label: 'Option 3' }
          ]}
          placeholder="Select an option"
          value={selectValue}
          onChange={(value) => setSelectValue(value as string)}
        />
      </GenericCard>

      <GenericCard title="Generic Textarea">
        <div className="space-y-4">
          <GenericTextarea
            placeholder="Enter your message here..."
            autoResize
            showCharCount
            maxLength={200}
            validation={{
              isValid: true,
              message: "Message looks good!"
            }}
          />
          <GenericTextarea
            placeholder="Disabled textarea"
            disabled
            defaultValue="This is disabled"
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Checkbox">
        <div className="space-y-4">
          <GenericCheckbox
            label="Accept terms and conditions"
            description="Please read and accept our terms"
            required
            validation={{
              isValid: true,
              message: "Terms accepted"
            }}
          />
          <GenericCheckbox
            label="Indeterminate checkbox"
            indeterminate
            defaultChecked
          />
          <GenericCheckbox
            label="Disabled checkbox"
            disabled
            defaultChecked
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Radio">
        <div className="space-y-4">
          <div className="space-y-2">
            <GenericRadio
              value="option1"
              label="Option 1"
              description="This is the first option"
              defaultChecked
            />
            <GenericRadio
              value="option2"
              label="Option 2"
              description="This is the second option"
            />
            <GenericRadio
              value="option3"
              label="Option 3"
              description="This is the third option"
              disabled
            />
          </div>
        </div>
      </GenericCard>

      <GenericCard title="Generic Switch">
        <div className="space-y-4">
          <GenericSwitch
            label="Enable notifications"
            description="Receive email notifications"
            showIcon
            validation={{
              isValid: true,
              message: "Notifications enabled"
            }}
          />
          <GenericSwitch
            label="Dark mode"
            description="Switch to dark theme"
            defaultChecked
          />
          <GenericSwitch
            label="Disabled switch"
            description="This switch is disabled"
            disabled
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Date Picker">
        <div className="space-y-4">
          <GenericDatePicker
            placeholder="Select a date"
            showCalendar
            validation={{
              isValid: true,
              message: "Date selected"
            }}
          />
          <GenericDatePicker
            placeholder="Select date and time"
            showTime
            showCalendar
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Multi Select">
        <div className="space-y-4">
          <GenericMultiSelect
            options={[
              { value: 'react', label: 'React', description: 'A JavaScript library' },
              { value: 'vue', label: 'Vue.js', description: 'Progressive framework' },
              { value: 'angular', label: 'Angular', description: 'Platform for building apps' },
              { value: 'svelte', label: 'Svelte', description: 'Cybernetically enhanced' }
            ]}
            placeholder="Select frameworks"
            searchable
            clearable
            maxSelections={3}
            validation={{
              isValid: true,
              message: "Frameworks selected"
            }}
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Slider">
        <div className="space-y-6">
          <GenericSlider
            defaultValue={50}
            min={0}
            max={100}
            step={5}
            showValue
            showTicks
            validation={{
              isValid: true,
              message: "Value selected"
            }}
          />
          <GenericSlider
            defaultValue={[20, 80]}
            min={0}
            max={100}
            range
            showValue
            showTicks
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Rating">
        <div className="space-y-4">
          <GenericRating
            defaultValue={4}
            showValue
            showLabel
            label="Rate this product"
            validation={{
              isValid: true,
              message: "Rating submitted"
            }}
          />
          <GenericRating
            defaultValue={3.5}
            allowHalf
            showValue
            showLabel
            label="Half star rating"
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Toggle">
        <div className="space-y-4">
          <GenericToggle
            label="Enable feature"
            description="Turn on this feature"
            showIcon
            validation={{
              isValid: true,
              message: "Feature enabled"
            }}
          />
          <GenericToggle
            label="Auto-save"
            description="Automatically save changes"
            defaultChecked
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic File Upload">
        <div className="space-y-4">
          <GenericFileUpload
            accept="image/*"
            multiple
            maxFiles={5}
            maxSize={5 * 1024 * 1024}
            showPreview
            validation={{
              isValid: true,
              message: "Files uploaded successfully"
            }}
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Password Input">
        <div className="space-y-4">
          <GenericPasswordInput
            placeholder="Enter your password"
            showStrength
            minLength={8}
            maxLength={128}
            validation={{
              isValid: true,
              message: "Password is strong"
            }}
          />
          <GenericPasswordInput
            placeholder="Confirm password"
            showStrength
            minLength={8}
            maxLength={128}
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Search Input">
        <div className="space-y-4">
          <GenericSearchInput
            placeholder="Search products..."
            suggestions={['iPhone', 'Samsung Galaxy', 'MacBook Pro', 'Dell XPS']}
            showFilters
            filters={[
              { id: 'category', label: 'Category', type: 'select', options: [
                { value: 'electronics', label: 'Electronics' },
                { value: 'clothing', label: 'Clothing' },
                { value: 'books', label: 'Books' }
              ]},
              { id: 'price', label: 'Price Range', type: 'number', placeholder: 'Max price' }
            ]}
            showSort
            sortOptions={[
              { value: 'name', label: 'Name A-Z' },
              { value: 'price-low', label: 'Price Low to High' },
              { value: 'price-high', label: 'Price High to Low' }
            ]}
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Color Picker">
        <div className="space-y-4">
          <GenericColorPicker
            label="Choose a color"
            description="Select your favorite color"
            showCustom
            showPresets
          />
          <GenericColorPicker
            label="Brand Color"
            description="Primary brand color"
            showCustom
            showPresets
            size="lg"
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Time Picker">
        <div className="space-y-4">
          <GenericTimePicker
            label="Select Time (24h)"
            description="Choose a time in 24-hour format"
            format="24h"
            showSeconds
          />
          <GenericTimePicker
            label="Select Time (12h)"
            description="Choose a time in 12-hour format"
            format="12h"
            showSeconds
          />
        </div>
      </GenericCard>
    </div>
  );

  const renderInteractiveComponents = () => (
    <div className="space-y-6">
      <ThemeSelector />
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Interactive Components</h2>
      
      <GenericCard title="Generic Button">
        <div className="space-x-4">
          <GenericButton variant="default">Default</GenericButton>
          <GenericButton variant="primary">Primary</GenericButton>
          <GenericButton variant="secondary">Secondary</GenericButton>
          <GenericButton variant="outline">Outline</GenericButton>
        </div>
      </GenericCard>

      <GenericCard title="Generic Modal">
        <GenericButton onClick={() => setModalOpen(true)}>
          Open Modal
        </GenericButton>
        <GenericModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          title="Modal Title"
          description="This is a modal description"
        >
          <p>Modal content goes here</p>
        </GenericModal>
      </GenericCard>

      <GenericCard title="Generic Dropdown">
        <GenericDropdown
          options={[
            { value: 'option1', label: 'Option 1' },
            { value: 'option2', label: 'Option 2' },
            { value: 'option3', label: 'Option 3' }
          ]}
          placeholder="Select an option"
          value={dropdownValue}
          onChange={setDropdownValue}
          searchable
          clearable
        />
      </GenericCard>

      <GenericCard title="Generic Popover">
        <GenericPopover
          content={<div className="p-4">This is popover content</div>}
          trigger="click"
          placement="bottom"
        >
          <Button>Open Popover</Button>
        </GenericPopover>
      </GenericCard>

      <GenericCard title="Generic Sheet">
        <GenericButton onClick={() => setSheetValue(true)}>
          Open Sheet
        </GenericButton>
        <GenericSheet
          open={sheetValue}
          onOpenChange={setSheetValue}
          title="Sheet Title"
          description="This is a sheet component"
          showClose
          showHeader
        >
          <div className="p-4">
            <p>This is the sheet content</p>
          </div>
        </GenericSheet>
      </GenericCard>

      <GenericCard title="Generic Drawer">
        <GenericButton onClick={() => setDrawerValue(true)}>
          Open Drawer
        </GenericButton>
        <GenericDrawer
          open={drawerValue}
          onOpenChange={setDrawerValue}
          title="Drawer Title"
          description="This is a drawer component"
          showClose
          showHeader
          position="right"
        >
          <div className="p-4">
            <p>This is the drawer content</p>
          </div>
        </GenericDrawer>
      </GenericCard>

      <GenericCard title="Generic Command">
        <GenericCommand
          items={[
            { id: '1', title: 'Search', description: 'Search for items' },
            { id: '2', title: 'Settings', description: 'Open settings' },
            { id: '3', title: 'Help', description: 'Get help' }
          ]}
          placeholder="Type a command or search..."
          showSearch
          showShortcuts
        />
      </GenericCard>

      <GenericCard title="Generic Accordion">
        <GenericAccordion
          items={[
            {
              id: 'item1',
              title: 'Section 1',
              content: 'This is the content of section 1'
            },
            {
              id: 'item2',
              title: 'Section 2',
              content: 'This is the content of section 2'
            }
          ]}
          allowMultiple
          showIcons
        />
      </GenericCard>

      <GenericCard title="Generic Menu">
        <GenericMenu
          items={menuItems}
          open={menuValue}
          onOpenChange={setMenuValue}
          trigger="click"
          placement="bottom-start"
        />
      </GenericCard>

      <GenericCard title="Generic Stepper">
        <GenericStepper
          steps={[
            { id: 'step1', title: 'Step 1', description: 'First step' },
            { id: 'step2', title: 'Step 2', description: 'Second step' },
            { id: 'step3', title: 'Step 3', description: 'Third step' }
          ]}
          currentStep={stepperValue}
          showProgress
          showNumbers
        />
      </GenericCard>

      <GenericCard title="Generic Counter">
        <GenericCounter
          value={counterValue}
          onChange={setCounterValue}
          min={0}
          max={100}
          step={1}
          showButtons
          showValue
        />
      </GenericCard>

      <GenericCard title="Generic Range">
        <GenericRange
          value={rangeValue}
          onChange={setRangeValue}
          min={0}
          max={100}
          step={1}
          showValue
          showTicks
        />
      </GenericCard>

      <GenericCard title="Generic Knob">
        <GenericKnob
          value={knobValue}
          onChange={setKnobValue}
          min={0}
          max={100}
          step={1}
          showValue
          showTicks
        />
      </GenericCard>

      <GenericCard title="Generic Joystick">
        <GenericJoystick
          value={joystickValue}
          onChange={setJoystickValue}
          showValue
          showTicks
        />
      </GenericCard>

      <GenericCard title="Generic Segmented Control">
        <GenericSegmentedControl
          options={[
            { value: 'option1', label: 'Option 1' },
            { value: 'option2', label: 'Option 2' },
            { value: 'option3', label: 'Option 3' }
          ]}
          value={segmentedValue}
          onChange={setSegmentedValue}
          showIcons
        />
      </GenericCard>

      <GenericCard title="Generic Toggle Group">
        <GenericToggleGroup
          options={[
            { value: 'option1', label: 'Option 1' },
            { value: 'option2', label: 'Option 2' },
            { value: 'option3', label: 'Option 3' }
          ]}
          value={toggleGroupValue}
          onChange={setToggleGroupValue}
          multiple
          showIcons
        />
      </GenericCard>
    </div>
  );

  const renderFeedbackComponents = () => (
    <div className="space-y-6">
      <ThemeSelector />
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Feedback Components</h2>
      
      <GenericCard title="Generic Alert">
        <div className="space-y-4">
          <GenericAlert
            title="Success Alert"
            type="success"
            showIcon
          />
          <GenericAlert
            title="Warning Alert"
            type="warning"
            showIcon
          />
          <GenericAlert
            title="Error Alert"
            type="error"
            showIcon
          />
        </div>
      </GenericCard>

      <GenericCard title="Generic Loading">
        <div className="space-y-4">
          <GenericLoading size="sm" />
          <GenericLoading size="md" />
          <GenericLoading size="lg" />
        </div>
      </GenericCard>

      <GenericCard title="Generic Toast">
        <GenericToast
          items={toastItems}
          position="top-right"
          showClose
          showProgress
          autoClose={5000}
        />
      </GenericCard>

      <GenericCard title="Generic Snackbar">
        <GenericSnackbar
          items={snackbarItems}
          position="bottom-center"
          showClose
          showProgress
          autoClose={3000}
        />
      </GenericCard>

      <GenericCard title="Generic Banner">
        <GenericBanner
          title="Important Notice"
          description="This is an important banner message"
          type="info"
          showClose
          showIcon
        />
      </GenericCard>

      <GenericCard title="Generic Callout">
        <GenericCallout
          title="Callout Title"
          description="This is a callout message"
          type="info"
          showIcon
          showClose
        />
      </GenericCard>

      <GenericCard title="Generic Status Indicator">
        <GenericStatusIndicator
          status="online"
          label="Online"
          showLabel
          showIcon
        />
      </GenericCard>

      <GenericCard title="Generic Loading Spinner">
        <GenericLoadingSpinner
          size="md"
          color="primary"
          showLabel
          label="Loading..."
        />
      </GenericCard>

      <GenericCard title="Generic Progress Ring">
        <GenericProgressRing
          value={progressRingValue}
          size="md"
          color="primary"
          showValue
          showLabel
          label="Progress"
        />
      </GenericCard>

      <GenericCard title="Generic Empty State">
        <GenericEmptyState
          title="No Data Found"
          description="There is no data to display"
          icon={<Search className="h-12 w-12" />}
          showAction
          actionLabel="Refresh"
          onAction={() => console.log('Refresh clicked')}
        />
      </GenericCard>
    </div>
  );

  const renderLayoutComponents = () => (
    <div className="space-y-6">
      <ThemeSelector />
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Layout Components</h2>
      
      <GenericCard title="Generic Container">
        <GenericContainer
          maxWidth="lg"
          padding="md"
          background="white"
          rounded="lg"
          shadow="md"
        >
          <div className="p-4">
            <h3 className="text-lg font-semibold mb-2">Container Content</h3>
            <p className="text-gray-600">This is a container with custom styling.</p>
          </div>
        </GenericContainer>
      </GenericCard>

      <GenericCard title="Generic Header">
        <GenericHeader
          title="Application Header"
          subtitle="Welcome to our platform"
          showSearch
          showNotifications
          showUserMenu
        />
      </GenericCard>

      <GenericCard title="Generic Footer">
        <GenericFooter
          sections={[
            {
              title: "Company",
              links: [
                { label: "About", href: "#" },
                { label: "Contact", href: "#" },
                { label: "Careers", href: "#" }
              ]
            },
            {
              title: "Support",
              links: [
                { label: "Help Center", href: "#" },
                { label: "Documentation", href: "#" },
                { label: "API", href: "#" }
              ]
            }
          ]}
          showSocial
          showNewsletter
        />
      </GenericCard>

      <GenericCard title="Generic Navbar">
        <GenericNavbar
          brand={{ name: "Brand", logo: "🚀" }}
          links={[
            { label: "Home", href: "#" },
            { label: "Products", href: "#" },
            { label: "About", href: "#" },
            { label: "Contact", href: "#" }
          ]}
          showSearch
          showUserMenu
        />
      </GenericCard>

      <GenericCard title="Generic Layout">
        <GenericLayout
          header={<div className="p-4 bg-gray-100 text-center">Header</div>}
          footer={<div className="p-4 bg-gray-100 text-center">Footer</div>}
          sidebar={<div className="p-4 bg-blue-50">Sidebar</div>}
          showSidebar
          sidebarPosition="left"
          size="md"
        >
          <div className="p-4">Main Content Area</div>
        </GenericLayout>
      </GenericCard>

      <GenericCard title="Generic Split Pane">
        <GenericSplitPane
          direction="horizontal"
          defaultSize={50}
          minSize={20}
          maxSize={80}
          resizable
          showHandle
        >
          <div className="p-4 bg-blue-50 h-32 flex items-center justify-center">
            Left Panel
          </div>
          <div className="p-4 bg-green-50 h-32 flex items-center justify-center">
            Right Panel
          </div>
        </GenericSplitPane>
      </GenericCard>

      <GenericCard title="Generic Stack">
        <GenericStack
          direction="vertical"
          spacing="md"
          align="start"
          justify="start"
        >
          <div className="p-2 bg-blue-100 rounded">Item 1</div>
          <div className="p-2 bg-green-100 rounded">Item 2</div>
          <div className="p-2 bg-yellow-100 rounded">Item 3</div>
        </GenericStack>
      </GenericCard>

      <GenericCard title="Generic Flex">
        <GenericFlex
          direction="horizontal"
          spacing="md"
          align="center"
          justify="space-between"
          wrap
        >
          <div className="p-2 bg-red-100 rounded">Flex Item 1</div>
          <div className="p-2 bg-purple-100 rounded">Flex Item 2</div>
          <div className="p-2 bg-pink-100 rounded">Flex Item 3</div>
        </GenericFlex>
      </GenericCard>
    </div>
  );

  const renderNavigationComponents = () => (
    <div className="space-y-6">
      <ThemeSelector />
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Navigation Components</h2>
      
      <GenericCard title="Generic Tabs">
        <GenericTabs
          items={tabItems}
          defaultActiveTab="tab1"
          onChange={(tabId) => console.log('Tab changed:', tabId)}
        />
      </GenericCard>

      <GenericCard title="Generic Menu">
        <GenericMenu
          items={menuItems}
          open={menuValue}
          onOpenChange={setMenuValue}
          trigger="click"
          placement="bottom-start"
        />
      </GenericCard>

      <GenericCard title="Generic Breadcrumb">
        <div className="flex items-center space-x-2 text-sm">
          <a href="#" className="text-blue-600 hover:text-blue-800">Home</a>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <a href="#" className="text-blue-600 hover:text-blue-800">Components</a>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <span className="text-gray-500">UI Components</span>
        </div>
      </GenericCard>

      <GenericCard title="Generic Stepper">
        <GenericStepper
          steps={[
            { id: 'step1', title: 'Step 1', description: 'First step' },
            { id: 'step2', title: 'Step 2', description: 'Second step' },
            { id: 'step3', title: 'Step 3', description: 'Third step' }
          ]}
          currentStep={stepperValue}
          showProgress
          showNumbers
        />
      </GenericCard>

      <GenericCard title="Generic Accordion">
        <GenericAccordion
          items={[
            {
              id: 'item1',
              title: 'Section 1',
              content: 'This is the content of section 1'
            },
            {
              id: 'item2',
              title: 'Section 2',
              content: 'This is the content of section 2'
            }
          ]}
          allowMultiple
          showIcons
        />
      </GenericCard>

      <GenericCard title="Generic Command">
        <GenericCommand
          items={[
            { id: '1', title: 'Search', description: 'Search for items' },
            { id: '2', title: 'Settings', description: 'Open settings' },
            { id: '3', title: 'Help', description: 'Get help' }
          ]}
          placeholder="Type a command or search..."
          showSearch
          showShortcuts
        />
      </GenericCard>

      <GenericCard title="Generic Pagination">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            Showing 1 to 10 of 100 results
          </div>
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline" disabled>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="outline">1</Button>
            <Button size="sm" variant="outline">2</Button>
            <Button size="sm" variant="outline">3</Button>
            <Button size="sm" variant="outline">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </GenericCard>
    </div>
  );

  const renderUserGuidanceComponents = () => (
    <div className="space-y-6">
      <ThemeSelector />
      <h2 className="text-2xl font-bold text-gray-900 mb-6">User Guidance Components</h2>
      
      <GenericCard title="Generic Tour">
        <GenericButton onClick={() => setTourValue(true)}>
          Start Tour
        </GenericButton>
        <GenericTour
          steps={tourSteps}
          open={tourValue}
          onOpenChange={setTourValue}
          showProgress
          showSkip
          showPrevious
          showNext
          showFinish
        />
      </GenericCard>

      <GenericCard title="Generic Onboarding">
        <GenericButton onClick={() => setOnboardingValue(true)}>
          Start Onboarding
        </GenericButton>
        <GenericOnboarding
          steps={[
            { id: 'step1', title: 'Welcome', description: 'Welcome to our platform', content: 'Welcome step content' },
            { id: 'step2', title: 'Setup', description: 'Complete your setup', content: 'Setup step content' }
          ]}
          open={onboardingValue}
          onOpenChange={setOnboardingValue}
          showProgress
          showSkip
          showPrevious
          showNext
          showFinish
        />
      </GenericCard>

      <GenericCard title="Generic Walkthrough">
        <GenericButton onClick={() => setWalkthroughValue(true)}>
          Start Walkthrough
        </GenericButton>
        <GenericWalkthrough
          steps={[
            { id: 'step1', title: 'Feature 1', description: 'Learn about this feature', content: 'Feature 1 content' },
            { id: 'step2', title: 'Feature 2', description: 'Learn about this feature', content: 'Feature 2 content' }
          ]}
          open={walkthroughValue}
          onOpenChange={setWalkthroughValue}
          showProgress
          showSkip
          showPrevious
          showNext
          showFinish
        />
      </GenericCard>

      <GenericCard title="Generic Tutorial">
        <GenericButton onClick={() => setTutorialValue(true)}>
          Start Tutorial
        </GenericButton>
        <GenericTutorial
          steps={[
            { id: 'step1', title: 'Tutorial 1', description: 'Learn step by step', content: 'Tutorial 1 content' },
            { id: 'step2', title: 'Tutorial 2', description: 'Continue learning', content: 'Tutorial 2 content' }
          ]}
          open={tutorialValue}
          onOpenChange={setTutorialValue}
          showProgress
          showSkip
          showPrevious
          showNext
          showFinish
        />
      </GenericCard>

      <GenericCard title="Generic Help">
        <GenericHelp
          sections={helpSections}
          contacts={helpContacts}
          showSearch
          showCategories
          showContacts
        />
      </GenericCard>

      <GenericCard title="Generic FAQ">
        <GenericFAQ
          items={faqItems}
          searchable
          showSearch
          showCategories
          showTags
        />
      </GenericCard>

      <GenericCard title="Generic Support">
        <GenericSupport
          tickets={[
            { id: '1', title: 'Support Ticket 1', status: 'open', priority: 'high', createdAt: new Date() },
            { id: '2', title: 'Support Ticket 2', status: 'closed', priority: 'medium', createdAt: new Date() }
          ]}
          showCreate
          showFilter
          showSearch
        />
      </GenericCard>
    </div>
  );

  const renderAdvancedComponents = () => (
    <div className="space-y-6">
      <ThemeSelector />
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Advanced Components</h2>
      
      <GenericCard title="Generic Command">
        <GenericCommand
          items={[
            { id: '1', title: 'Search', description: 'Search for items' },
            { id: '2', title: 'Settings', description: 'Open settings' },
            { id: '3', title: 'Help', description: 'Get help' }
          ]}
          placeholder="Type a command or search..."
          showSearch
          showShortcuts
        />
      </GenericCard>

      <GenericCard title="Generic Accordion">
        <GenericAccordion
          items={[
            {
              id: 'item1',
              title: 'Section 1',
              content: 'This is the content of section 1'
            },
            {
              id: 'item2',
              title: 'Section 2',
              content: 'This is the content of section 2'
            }
          ]}
          allowMultiple
          showIcons
        />
      </GenericCard>

      <GenericCard title="Generic Tooltip">
        <div className="space-y-4">
          <GenericTooltip content="This is a tooltip">
            <Button>Hover me</Button>
          </GenericTooltip>
          <GenericTooltip content="Tooltip with delay" delay={1000}>
            <Button>Hover with delay</Button>
          </GenericTooltip>
        </div>
      </GenericCard>

      <GenericCard title="Generic Progress">
        <div className="space-y-4">
          <GenericProgress value={75} showValue label="Progress" />
          <GenericProgress value={50} showValue label="Half way" />
          <GenericProgress value={25} showValue label="Getting started" />
        </div>
      </GenericCard>

      <GenericCard title="Generic Badge">
        <div className="space-x-4">
          <GenericBadge variant="default">Default</GenericBadge>
          <GenericBadge variant="secondary">Secondary</GenericBadge>
          <GenericBadge variant="outline">Outline</GenericBadge>
          <GenericBadge variant="destructive">Destructive</GenericBadge>
        </div>
      </GenericCard>

      <GenericCard title="Generic Carousel" description="Image and content carousel with auto-play">
        <GenericCarousel
          items={[
            {
              id: '1',
              title: 'Welcome to Our Platform',
              description: 'Discover amazing features and capabilities',
              content: (
                <div className="text-center">
                  <div className="w-32 h-32 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <CalendarIcon className="h-16 w-16 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Feature 1</h3>
                  <p className="text-gray-600">This is the first feature of our platform</p>
                </div>
              )
            },
            {
              id: '2',
              title: 'Advanced Analytics',
              description: 'Get insights with powerful analytics',
              content: (
                <div className="text-center">
                  <div className="w-32 h-32 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <BarChart3 className="h-16 w-16 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Feature 2</h3>
                  <p className="text-gray-600">Advanced analytics and reporting</p>
                </div>
              )
            },
            {
              id: '3',
              title: 'Team Collaboration',
              description: 'Work together seamlessly',
              content: (
                <div className="text-center">
                  <div className="w-32 h-32 bg-purple-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <Users className="h-16 w-16 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Feature 3</h3>
                  <p className="text-gray-600">Collaborate with your team effectively</p>
                </div>
              )
            }
          ]}
          autoPlay
          autoPlayInterval={4000}
          showDots
          showArrows
          height={300}
        />
      </GenericCard>

      <GenericCard title="Generic Timeline" description="Timeline component for tracking progress">
        <GenericTimeline
          items={[
            {
              id: '1',
              title: 'Project Started',
              description: 'Initial project setup and planning',
              timestamp: '2024-01-01',
              status: 'completed'
            },
            {
              id: '2',
              title: 'Development Phase',
              description: 'Core development and feature implementation',
              timestamp: '2024-01-15',
              status: 'completed'
            },
            {
              id: '3',
              title: 'Testing & QA',
              description: 'Quality assurance and testing',
              timestamp: '2024-02-01',
              status: 'current'
            },
            {
              id: '4',
              title: 'Deployment',
              description: 'Production deployment and launch',
              timestamp: '2024-02-15',
              status: 'upcoming'
            }
          ]}
          variant="detailed"
          showIcons
          showTimestamps
        />
      </GenericCard>

      <GenericCard title="Generic Kanban Board" description="Drag and drop kanban board for project management">
        <GenericKanban
          columns={[
            {
              id: 'todo',
              title: 'To Do',
              status: 'todo',
              color: '#6b7280',
              cards: [
                {
                  id: '1',
                  title: 'Design new homepage',
                  description: 'Create wireframes and mockups',
                  status: 'todo',
                  priority: 'high',
                  assignee: { id: '1', name: 'John Doe' },
                  tags: ['design', 'frontend']
                },
                {
                  id: '2',
                  title: 'Setup database',
                  description: 'Configure database schema',
                  status: 'todo',
                  priority: 'medium',
                  assignee: { id: '2', name: 'Jane Smith' },
                  tags: ['backend', 'database']
                }
              ]
            },
            {
              id: 'in-progress',
              title: 'In Progress',
              status: 'in-progress',
              color: '#3b82f6',
              cards: [
                {
                  id: '3',
                  title: 'Implement user auth',
                  description: 'Add authentication system',
                  status: 'in-progress',
                  priority: 'high',
                  assignee: { id: '3', name: 'Bob Johnson' },
                  tags: ['backend', 'security']
                }
              ]
            },
            {
              id: 'done',
              title: 'Done',
              status: 'done',
              color: '#10b981',
              cards: [
                {
                  id: '4',
                  title: 'Project setup',
                  description: 'Initial project configuration',
                  status: 'done',
                  priority: 'low',
                  assignee: { id: '1', name: 'John Doe' },
                  tags: ['setup']
                }
              ]
            }
          ]}
          onCardMove={(cardId, fromStatus, toStatus) => {
            console.log(`Card ${cardId} moved from ${fromStatus} to ${toStatus}`);
          }}
          showAddCard
          showAddColumn
        />
      </GenericCard>

      <GenericCard title="Generic Wizard" description="Multi-step wizard for complex workflows">
        <GenericWizard
          steps={[
            {
              id: 'step1',
              title: 'Personal Information',
              description: 'Enter your basic details',
              content: (
                <div className="space-y-4">
                  <GenericInput placeholder="First Name" />
                  <GenericInput placeholder="Last Name" />
                  <GenericInput placeholder="Email" type="email" />
                </div>
              ),
              isValid: true
            },
            {
              id: 'step2',
              title: 'Preferences',
              description: 'Configure your preferences',
              content: (
                <div className="space-y-4">
                  <GenericSelect
                    options={[
                      { value: 'light', label: 'Light Theme' },
                      { value: 'dark', label: 'Dark Theme' },
                      { value: 'auto', label: 'Auto' }
                    ]}
                    placeholder="Select Theme"
                  />
                  <GenericCheckbox label="Enable notifications" />
                  <GenericCheckbox label="Enable analytics" />
                </div>
              ),
              isValid: true
            },
            {
              id: 'step3',
              title: 'Review & Complete',
              description: 'Review your information',
              content: (
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">Summary</h4>
                    <p className="text-sm text-gray-600">
                      Please review your information before completing the setup.
                    </p>
                  </div>
                </div>
              ),
              isValid: true
            }
          ]}
          onComplete={(data) => {
            console.log('Wizard completed with data:', data);
          }}
          showProgress
          showStepNumbers
        />
      </GenericCard>

      <GenericCard title="Generic Calendar" description="Full-featured calendar component">
        <GenericCalendar
          events={[
            {
              id: '1',
              title: 'Team Meeting',
              start: new Date(2024, 0, 15, 10, 0),
              end: new Date(2024, 0, 15, 11, 0),
              color: '#3b82f6',
              description: 'Weekly team standup'
            },
            {
              id: '2',
              title: 'Project Deadline',
              start: new Date(2024, 0, 20, 9, 0),
              end: new Date(2024, 0, 20, 17, 0),
              color: '#ef4444',
              description: 'Final project submission'
            },
            {
              id: '3',
              title: 'Client Call',
              start: new Date(2024, 0, 25, 14, 0),
              end: new Date(2024, 0, 25, 15, 0),
              color: '#10b981',
              description: 'Client feedback session'
            }
          ]}
          onEventClick={(event) => {
            console.log('Event clicked:', event);
          }}
          onEventAdd={(date) => {
            console.log('Add event for date:', date);
          }}
          showAddButton
          showTime
        />
      </GenericCard>
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', content: renderOverview(), icon: <Grid className="h-4 w-4" /> },
    { id: 'data', label: 'Data Components', content: renderDataComponents(), icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'forms', label: 'Form Components', content: renderFormComponents(), icon: <Edit className="h-4 w-4" /> },
    { id: 'interactive', label: 'Interactive', content: renderInteractiveComponents(), icon: <MousePointer className="h-4 w-4" /> },
    { id: 'feedback', label: 'Feedback', content: renderFeedbackComponents(), icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'layout', label: 'Layout', content: renderLayoutComponents(), icon: <Layout className="h-4 w-4" /> },
    { id: 'navigation', label: 'Navigation', content: renderNavigationComponents(), icon: <Compass className="h-4 w-4" /> },
    { id: 'user-guidance', label: 'User Guidance', content: renderUserGuidanceComponents(), icon: <HelpCircle className="h-4 w-4" /> },
    { id: 'advanced', label: 'Advanced', content: renderAdvancedComponents(), icon: <Zap className="h-4 w-4" /> }
  ];

  const components = [
    {
      id: 'data-table',
      name: 'Generic Data Table',
      description: 'Advanced data table with sorting, filtering, pagination',
      category: 'data',
      features: [
        'Sorting & Filtering',
        'Row Selection',
        'Pagination',
        'Export Functionality',
        'Responsive Design',
        'Theme Support'
      ]
    },
    {
      id: 'card',
      name: 'Generic Card',
      description: 'Flexible card component with multiple variants',
      category: 'layout',
      features: [
        'Multiple Variants',
        'Header & Footer',
        'Loading States',
        'Theme Support',
        'Interactive States',
        'Responsive Design'
      ]
    },
    {
      id: 'button',
      name: 'Generic Button',
      description: 'Comprehensive button component with multiple styles',
      category: 'interactive',
      features: [
        'Multiple Variants',
        'Size Options',
        'Loading States',
        'Icon Support',
        'Theme Support',
        'Accessibility'
      ]
    },
    {
      id: 'modal',
      name: 'Generic Modal',
      description: 'Advanced modal with multiple configurations',
      category: 'interactive',
      features: [
        'Multiple Sizes',
        'Backdrop Options',
        'Animation Support',
        'Keyboard Navigation',
        'Theme Support',
        'Responsive Design'
      ]
    },
    {
      id: 'input',
      name: 'Generic Input',
      description: 'Enhanced input component with validation',
      category: 'forms',
      features: [
        'Validation Support',
        'Multiple Types',
        'Icon Support',
        'Theme Support',
        'Accessibility',
        'Error Handling'
      ]
    },
    {
      id: 'select',
      name: 'Generic Select',
      description: 'Advanced select component with search and multi-select',
      category: 'forms',
      features: [
        'Search Functionality',
        'Multi-select Support',
        'Custom Options',
        'Theme Support',
        'Keyboard Navigation',
        'Accessibility'
      ]
    },
    {
      id: 'badge',
      name: 'Generic Badge',
      description: 'Flexible badge component for status and labels',
      category: 'feedback',
      features: [
        'Multiple Variants',
        'Size Options',
        'Icon Support',
        'Theme Support',
        'Custom Colors',
        'Responsive Design'
      ]
    },
    {
      id: 'loading',
      name: 'Generic Loading',
      description: 'Loading component with multiple animations',
      category: 'feedback',
      features: [
        'Multiple Animations',
        'Size Options',
        'Text Support',
        'Theme Support',
        'Custom Colors',
        'Accessibility'
      ]
    },
    {
      id: 'tabs',
      name: 'Generic Tabs',
      description: 'Tab component with multiple configurations',
      category: 'navigation',
      features: [
        'Multiple Orientations',
        'Icon Support',
        'Keyboard Navigation',
        'Theme Support',
        'Responsive Design',
        'Accessibility'
      ]
    },
    {
      id: 'alert',
      name: 'Generic Alert',
      description: 'Alert component with multiple types and actions',
      category: 'feedback',
      features: [
        'Multiple Types',
        'Action Buttons',
        'Dismissible',
        'Theme Support',
        'Icon Support',
        'Accessibility'
      ]
    },
    {
      id: 'tooltip',
      name: 'Generic Tooltip',
      description: 'Tooltip component with multiple positions',
      category: 'feedback',
      features: [
        'Multiple Positions',
        'Custom Content',
        'Delay Options',
        'Theme Support',
        'Responsive Design',
        'Accessibility'
      ]
    },
    {
      id: 'progress',
      name: 'Generic Progress',
      description: 'Progress component with multiple styles',
      category: 'feedback',
      features: [
        'Linear & Circular',
        'Multiple Sizes',
        'Custom Colors',
        'Theme Support',
        'Animation Support',
        'Accessibility'
      ]
    },
    {
      id: 'password-input',
      name: 'Generic Password Input',
      description: 'Secure password input with strength indicator',
      category: 'forms',
      features: [
        'Password Strength',
        'Show/Hide Toggle',
        'Validation Support',
        'Character Counter',
        'Security Features',
        'Theme Support'
      ]
    },
    {
      id: 'search-input',
      name: 'Generic Search Input',
      description: 'Advanced search with filters and suggestions',
      category: 'forms',
      features: [
        'Search Suggestions',
        'Filter Support',
        'Sort Options',
        'Real-time Search',
        'Keyboard Navigation',
        'Theme Support'
      ]
    },
    {
      id: 'color-picker',
      name: 'Generic Color Picker',
      description: 'Color selection with presets and custom colors',
      category: 'forms',
      features: [
        'Preset Colors',
        'Custom Color Input',
        'Color Preview',
        'Multiple Formats',
        'Accessibility',
        'Theme Support'
      ]
    },
    {
      id: 'time-picker',
      name: 'Generic Time Picker',
      description: 'Time selection with 12h/24h formats',
      category: 'forms',
      features: [
        '12h/24h Formats',
        'Seconds Support',
        'Keyboard Input',
        'Visual Controls',
        'Validation',
        'Theme Support'
      ]
    },
    {
      id: 'chart',
      name: 'Generic Chart',
      description: 'Data visualization with multiple chart types',
      category: 'data',
      features: [
        'Multiple Chart Types',
        'Interactive Elements',
        'Custom Colors',
        'Animation Support',
        'Responsive Design',
        'Theme Support'
      ]
    },
    {
      id: 'pagination',
      name: 'Generic Pagination',
      description: 'Navigation component for large datasets',
      category: 'navigation',
      features: [
        'Page Navigation',
        'Info Display',
        'Customizable Controls',
        'Keyboard Support',
        'Responsive Design',
        'Theme Support'
      ]
    },
    {
      id: 'breadcrumb',
      name: 'Generic Breadcrumb',
      description: 'Navigation breadcrumb for hierarchical content',
      category: 'navigation',
      features: [
        'Hierarchical Navigation',
        'Icon Support',
        'Multiple Variants',
        'Accessibility',
        'Responsive Design',
        'Theme Support'
      ]
    },
    {
      id: 'carousel',
      name: 'Generic Carousel',
      description: 'Image and content carousel with auto-play',
      category: 'interactive',
      features: [
        'Auto-play Support',
        'Navigation Controls',
        'Dot Indicators',
        'Thumbnail Support',
        'Responsive Design',
        'Theme Support'
      ]
    },
    {
      id: 'timeline',
      name: 'Generic Timeline',
      description: 'Timeline component for tracking progress',
      category: 'data',
      features: [
        'Multiple Status Types',
        'Icon Support',
        'Timestamps',
        'Vertical/Horizontal Layout',
        'Click Handlers',
        'Theme Support'
      ]
    },
    {
      id: 'kanban',
      name: 'Generic Kanban Board',
      description: 'Drag and drop kanban board for project management',
      category: 'interactive',
      features: [
        'Drag & Drop',
        'Card Management',
        'Column Management',
        'Priority Indicators',
        'Assignee Support',
        'Theme Support'
      ]
    },
    {
      id: 'wizard',
      name: 'Generic Wizard',
      description: 'Multi-step wizard for complex workflows',
      category: 'interactive',
      features: [
        'Step Navigation',
        'Progress Tracking',
        'Validation Support',
        'Skip Options',
        'Customizable Steps',
        'Theme Support'
      ]
    },
    {
      id: 'calendar',
      name: 'Generic Calendar',
      description: 'Full-featured calendar component',
      category: 'data',
      features: [
        'Event Management',
        'Multiple Views',
        'Date Selection',
        'Event Creation',
        'Time Support',
        'Theme Support'
      ]
    }
  ];


  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <GenericTabs
          tabs={tabs}
          defaultActiveTab="overview"
          onChange={setActiveTab}
          className="mb-8"
          variant="pills"
          size="lg"
        />
      </div>
    </div>
  );
}
