import { Metadata } from 'next';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, P } from '@/components/common/Typography';
import {
  Settings,
  Save,
  Mail,
  Shield,
  Database,
  Globe,
  Bell,
  Palette,
  Key,
  Server,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'System Settings',
  description: 'Configure application settings and system configuration.',
};

const settingCategories = [
  {
    id: 'general',
    title: 'General Settings',
    description: 'Basic application configuration',
    icon: Settings,
    settings: [
      {
        key: 'app_name',
        label: 'Application Name',
        value: 'SaaS Starter',
        type: 'text',
        description: 'The name of your application',
      },
      {
        key: 'app_description',
        label: 'Application Description',
        value: 'A fully optimized, production-ready Next.js SaaS Starter',
        type: 'textarea',
        description: 'Brief description of your application',
      },
      {
        key: 'app_url',
        label: 'Application URL',
        value: 'https://your-app.com',
        type: 'url',
        description: 'The public URL of your application',
      },
      {
        key: 'maintenance_mode',
        label: 'Maintenance Mode',
        value: false,
        type: 'boolean',
        description: 'Enable maintenance mode to restrict access',
      },
    ],
  },
  {
    id: 'email',
    title: 'Email Settings',
    description: 'Configure email notifications and SMTP',
    icon: Mail,
    settings: [
      {
        key: 'smtp_host',
        label: 'SMTP Host',
        value: 'smtp.gmail.com',
        type: 'text',
        description: 'SMTP server hostname',
      },
      {
        key: 'smtp_port',
        label: 'SMTP Port',
        value: 587,
        type: 'number',
        description: 'SMTP server port',
      },
      {
        key: 'smtp_username',
        label: 'SMTP Username',
        value: 'your-email@gmail.com',
        type: 'email',
        description: 'SMTP authentication username',
      },
      {
        key: 'email_from',
        label: 'From Email',
        value: 'noreply@your-app.com',
        type: 'email',
        description: 'Default sender email address',
      },
    ],
  },
  {
    id: 'security',
    title: 'Security Settings',
    description: 'Configure security and authentication',
    icon: Shield,
    settings: [
      {
        key: 'password_min_length',
        label: 'Minimum Password Length',
        value: 8,
        type: 'number',
        description: 'Minimum required password length',
      },
      {
        key: 'session_timeout',
        label: 'Session Timeout (minutes)',
        value: 60,
        type: 'number',
        description: 'How long user sessions remain active',
      },
      {
        key: 'max_login_attempts',
        label: 'Max Login Attempts',
        value: 5,
        type: 'number',
        description: 'Maximum failed login attempts before lockout',
      },
      {
        key: 'require_email_verification',
        label: 'Require Email Verification',
        value: true,
        type: 'boolean',
        description: 'Require users to verify their email address',
      },
    ],
  },
  {
    id: 'storage',
    title: 'Storage Settings',
    description: 'Configure file storage and limits',
    icon: Database,
    settings: [
      {
        key: 'max_file_size',
        label: 'Max File Size (MB)',
        value: 10,
        type: 'number',
        description: 'Maximum file upload size in megabytes',
      },
      {
        key: 'allowed_file_types',
        label: 'Allowed File Types',
        value: 'jpg,jpeg,png,pdf,doc,docx,txt',
        type: 'text',
        description: 'Comma-separated list of allowed file extensions',
      },
      {
        key: 'storage_provider',
        label: 'Storage Provider',
        value: 'local',
        type: 'select',
        options: ['local', 'aws-s3', 'cloudinary'],
        description: 'File storage provider',
      },
    ],
  },
  {
    id: 'notifications',
    title: 'Notification Settings',
    description: 'Configure system notifications',
    icon: Bell,
    settings: [
      {
        key: 'email_notifications',
        label: 'Enable Email Notifications',
        value: true,
        type: 'boolean',
        description: 'Send email notifications to users',
      },
      {
        key: 'push_notifications',
        label: 'Enable Push Notifications',
        value: false,
        type: 'boolean',
        description: 'Send push notifications to users',
      },
      {
        key: 'admin_notifications',
        label: 'Admin Notifications',
        value: true,
        type: 'boolean',
        description: 'Send notifications to administrators',
      },
    ],
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H1 className="text-3xl">System Settings</H1>
          <P>Configure application settings and system configuration.</P>
        </div>
        <Button>
          <Save className="mr-2 h-4 w-4" />
          Save All Changes
        </Button>
      </div>

      {/* Settings Categories */}
      <div className="space-y-6">
        {settingCategories.map((category) => (
          <Card key={category.id}>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <category.icon className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle>{category.title}</CardTitle>
                  <CardDescription>{category.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {category.settings.map((setting) => (
                  <div key={setting.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium">
                          {setting.label}
                        </label>
                        <p className="text-xs text-muted-foreground">
                          {setting.description}
                        </p>
                      </div>
                    </div>
                    <div className="max-w-md">
                      {setting.type === 'text' && (
                        <input
                          type="text"
                          defaultValue={setting.value as string}
                          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                        />
                      )}
                      {setting.type === 'email' && (
                        <input
                          type="email"
                          defaultValue={setting.value as string}
                          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                        />
                      )}
                      {setting.type === 'url' && (
                        <input
                          type="url"
                          defaultValue={setting.value as string}
                          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                        />
                      )}
                      {setting.type === 'number' && (
                        <input
                          type="number"
                          defaultValue={setting.value as number}
                          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                        />
                      )}
                      {setting.type === 'textarea' && (
                        <textarea
                          defaultValue={setting.value as string}
                          rows={3}
                          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                        />
                      )}
                      {setting.type === 'boolean' && (
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            defaultChecked={setting.value as boolean}
                            className="rounded"
                          />
                          <span className="text-sm">
                            {setting.value ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                      )}
                      {setting.type === 'select' && (
                        <select
                          defaultValue={setting.value as string}
                          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                        >
                          {(setting as any).options?.map((option: string) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common administrative tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="h-20 flex-col">
              <Database className="mb-2 h-6 w-6" />
              Backup Database
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Server className="mb-2 h-6 w-6" />
              Clear Cache
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Key className="mb-2 h-6 w-6" />
              Generate API Key
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Globe className="mb-2 h-6 w-6" />
              Test Email
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
