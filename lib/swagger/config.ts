/**
 * Swagger Configuration
 *
 * Configuration for auto-generated API documentation
 */

import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SaaS Starter API',
      version: '1.0.0',
      description:
        'A comprehensive SaaS starter application with multi-tenancy, authentication, and organization management',
      contact: {
        name: 'API Support',
        email: 'support@saasstarter.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        description: 'Development server',
      },
      {
        url: 'https://api.saasstarter.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for authentication',
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'access_token',
          description: 'Access token stored in HTTP-only cookie',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Unique user identifier',
              example: 'cmggou24100012llwyvvn1y8t',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'user@example.com',
            },
            name: {
              type: 'string',
              description: 'User full name',
              example: 'John Doe',
            },
            role: {
              type: 'string',
              enum: ['super_admin', 'tenant_admin', 'member'],
              description: 'User role',
              example: 'tenant_admin',
            },
            tenantId: {
              type: 'string',
              nullable: true,
              description: 'Associated tenant ID',
              example: 'cmggou24100012llwyvvn1y8t',
            },
            isActive: {
              type: 'boolean',
              description: 'Whether user account is active',
              example: true,
            },
            emailVerified: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'Email verification timestamp',
              example: '2024-01-15T10:30:00Z',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'User creation timestamp',
              example: '2024-01-15T10:30:00Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'User last update timestamp',
              example: '2024-01-15T10:30:00Z',
            },
          },
        },
        Tenant: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Unique tenant identifier',
              example: 'cmggou24100012llwyvvn1y8t',
            },
            name: {
              type: 'string',
              description: 'Tenant name',
              example: 'Acme Corporation',
            },
            slug: {
              type: 'string',
              description: 'Tenant URL slug',
              example: 'acme-corp',
            },
            domain: {
              type: 'string',
              nullable: true,
              description: 'Custom domain',
              example: 'acme.example.com',
            },
            subdomain: {
              type: 'string',
              nullable: true,
              description: 'Subdomain',
              example: 'acme',
            },
            logo: {
              type: 'string',
              nullable: true,
              description: 'Tenant logo URL',
              example: 'https://example.com/logo.png',
            },
            subscription: {
              type: 'string',
              enum: ['FREE', 'PRO', 'ENTERPRISE'],
              description: 'Subscription plan',
              example: 'PRO',
            },
            isActive: {
              type: 'boolean',
              description: 'Whether tenant is active',
              example: true,
            },
            trialEndsAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'Trial end date',
              example: '2024-02-15T10:30:00Z',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Tenant creation timestamp',
              example: '2024-01-15T10:30:00Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Tenant last update timestamp',
              example: '2024-01-15T10:30:00Z',
            },
          },
        },
        Organization: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Unique organization identifier',
              example: 'cmggou24100012llwyvvn1y8t',
            },
            name: {
              type: 'string',
              description: 'Organization name',
              example: 'Engineering Team',
            },
            description: {
              type: 'string',
              nullable: true,
              description: 'Organization description',
              example: 'Main engineering organization',
            },
            slug: {
              type: 'string',
              description: 'Organization URL slug',
              example: 'engineering-team',
            },
            logo: {
              type: 'string',
              nullable: true,
              description: 'Organization logo URL',
              example: 'https://example.com/logo.png',
            },
            website: {
              type: 'string',
              nullable: true,
              description: 'Organization website',
              example: 'https://engineering.example.com',
            },
            domain: {
              type: 'string',
              nullable: true,
              description: 'Custom domain',
              example: 'engineering.example.com',
            },
            subdomain: {
              type: 'string',
              nullable: true,
              description: 'Subdomain',
              example: 'engineering',
            },
            isActive: {
              type: 'boolean',
              description: 'Whether organization is active',
              example: true,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Organization creation timestamp',
              example: '2024-01-15T10:30:00Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Organization last update timestamp',
              example: '2024-01-15T10:30:00Z',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Request success status',
              example: false,
            },
            error: {
              type: 'string',
              description: 'Error message',
              example: 'Invalid credentials',
            },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string',
                    example: 'email',
                  },
                  message: {
                    type: 'string',
                    example: 'Invalid email format',
                  },
                },
              },
              description: 'Validation error details',
            },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Request success status',
              example: true,
            },
            message: {
              type: 'string',
              description: 'Success message',
              example: 'Operation completed successfully',
            },
            data: {
              type: 'object',
              description: 'Response data',
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
      {
        cookieAuth: [],
      },
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization',
      },
      {
        name: 'Users',
        description: 'User management operations',
      },
      {
        name: 'Tenants',
        description: 'Tenant management operations',
      },
      {
        name: 'Organizations',
        description: 'Organization management operations',
      },
      {
        name: 'Teams',
        description: 'Team and member management',
      },
      {
        name: 'Email',
        description: 'Email verification and notifications',
      },
      {
        name: 'Admin',
        description: 'Administrative operations',
      },
    ],
  },
  apis: [
    './app/api/**/*.ts', // API routes
    './lib/**/*.ts', // Library files
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
export default swaggerSpec;
