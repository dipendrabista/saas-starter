'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  BookOpen,
  Code,
  Server,
  Shield,
  Users,
  Building2,
  Mail,
  Settings,
} from 'lucide-react';
import Link from 'next/link';

// Dynamically import SwaggerUI to avoid SSR issues
const SwaggerUI = dynamic(() => import('swagger-ui-react'), { ssr: false });

export default function ApiDocsPage() {
  const [swaggerSpec, setSwaggerSpec] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch the Swagger specification
    const fetchSwaggerSpec = async () => {
      try {
        const response = await fetch('/api/swagger');
        const spec = await response.json();
        setSwaggerSpec(spec);
      } catch (error) {
        console.error('Error fetching Swagger spec:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSwaggerSpec();
  }, []);

  const apiEndpoints = [
    {
      name: 'Authentication',
      description: 'User login, registration, and token management',
      icon: Shield,
      endpoints: [
        '/api/auth/login',
        '/api/auth/register',
        '/api/auth/me',
        '/api/auth/logout',
      ],
      color: 'bg-blue-500/100',
    },
    {
      name: 'Users',
      description: 'User profile and account management',
      icon: Users,
      endpoints: [
        '/api/users',
        '/api/users/profile',
        '/api/users/change-password',
      ],
      color: 'bg-green-500/100',
    },
    {
      name: 'Tenants',
      description: 'Multi-tenant organization management',
      icon: Building2,
      endpoints: [
        '/api/tenants',
        '/api/tenants/settings',
        '/api/tenants/switch',
      ],
      color: 'bg-purple-500',
    },
    {
      name: 'Organizations',
      description: 'Organization and team management',
      icon: Building2,
      endpoints: [
        '/api/organizations',
        '/api/organizations/create',
        '/api/organizations/team',
      ],
      color: 'bg-orange-500',
    },
    {
      name: 'Email',
      description: 'Email verification and notifications',
      icon: Mail,
      endpoints: [
        '/api/auth/verify-email',
        '/api/auth/send-verification',
        '/api/auth/forgot-password',
      ],
      color: 'bg-red-500/100',
    },
    {
      name: 'Admin',
      description: 'Administrative operations and system management',
      icon: Settings,
      endpoints: [
        '/api/admin/users',
        '/api/admin/tenants',
        '/api/admin/analytics',
      ],
      color: 'bg-muted0',
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading API documentation...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <div className="bg-background shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-500/20 rounded-lg">
                <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  API Documentation
                </h1>
                <p className="text-muted-foreground">
                  Interactive API documentation for SaaS Starter
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="text-sm">
                <Server className="w-4 h-4 mr-1" />
                v1.0.0
              </Badge>
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              {/* API Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">API Overview</CardTitle>
                  <CardDescription>
                    Comprehensive REST API for SaaS Starter application
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Base URL</span>
                    <code className="bg-muted px-2 py-1 rounded text-xs">
                      {process.env.NEXT_PUBLIC_APP_URL ||
                        'http://localhost:3000'}
                    </code>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Authentication</span>
                    <Badge variant="outline" className="text-xs">
                      JWT
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Format</span>
                    <Badge variant="outline" className="text-xs">
                      JSON
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* API Endpoints */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">API Endpoints</CardTitle>
                  <CardDescription>
                    Available API endpoints by category
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {apiEndpoints.map((category, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <div
                          className={`w-3 h-3 rounded-full ${category.color}`}
                        ></div>
                        <span className="font-medium text-sm">
                          {category.name}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground ml-5">
                        {category.description}
                      </p>
                      <div className="ml-5 space-y-1">
                        {category.endpoints.slice(0, 2).map((endpoint, idx) => (
                          <div
                            key={idx}
                            className="text-xs text-muted-foreground font-mono"
                          >
                            {endpoint}
                          </div>
                        ))}
                        {category.endpoints.length > 2 && (
                          <div className="text-xs text-gray-400">
                            +{category.endpoints.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Quick Links */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Link href="/api-docs#authentication" className="block">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      Authentication
                    </Button>
                  </Link>
                  <Link href="/api-docs#users" className="block">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                    >
                      <Users className="w-4 h-4 mr-2" />
                      User Management
                    </Button>
                  </Link>
                  <Link href="/api-docs#tenants" className="block">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                    >
                      <Building2 className="w-4 h-4 mr-2" />
                      Tenant Management
                    </Button>
                  </Link>
                  <Link href="/api-docs#organizations" className="block">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                    >
                      <Building2 className="w-4 h-4 mr-2" />
                      Organizations
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Code className="w-5 h-5" />
                  <span>Interactive API Documentation</span>
                </CardTitle>
                <CardDescription>
                  Explore and test API endpoints directly in your browser
                </CardDescription>
              </CardHeader>
              <CardContent>
                {swaggerSpec && (
                  <SwaggerUI
                    spec={swaggerSpec}
                    docExpansion="list"
                    defaultModelsExpandDepth={2}
                    defaultModelExpandDepth={2}
                    displayRequestDuration={true}
                    tryItOutEnabled={true}
                    requestInterceptor={(request) => {
                      // Add authentication headers if available
                      const token = localStorage.getItem('access_token');
                      if (token) {
                        request.headers.Authorization = `Bearer ${token}`;
                      }
                      return request;
                    }}
                    responseInterceptor={(response) => {
                      // Handle responses
                      return response;
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
