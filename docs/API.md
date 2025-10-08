# SaaS Starter API Documentation

## Overview

The SaaS Starter API provides a comprehensive REST API for building multi-tenant SaaS applications. It includes authentication, user management, tenant management, organization management, and more.

## Base URL

- **Development:** `http://localhost:3000`
- **Production:** `https://api.saasstarter.com`

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. You can authenticate using:

1. **Bearer Token:** Include the JWT token in the `Authorization` header
2. **HTTP-Only Cookie:** The token is automatically included in requests

### Getting an Access Token

```bash
# Login to get access token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

## API Endpoints

### Authentication

| Method | Endpoint                      | Description             |
| ------ | ----------------------------- | ----------------------- |
| POST   | `/api/auth/login`             | User login              |
| POST   | `/api/auth/register`          | User registration       |
| POST   | `/api/auth/logout`            | User logout             |
| GET    | `/api/auth/me`                | Get current user        |
| POST   | `/api/auth/verify-email`      | Verify email address    |
| POST   | `/api/auth/send-verification` | Send verification email |
| POST   | `/api/auth/forgot-password`   | Request password reset  |
| POST   | `/api/auth/reset-password`    | Reset password          |

### Users

| Method | Endpoint                     | Description            |
| ------ | ---------------------------- | ---------------------- |
| GET    | `/api/users`                 | Get users (admin only) |
| GET    | `/api/users/profile`         | Get user profile       |
| PUT    | `/api/users/profile`         | Update user profile    |
| POST   | `/api/users/change-password` | Change password        |

### Tenants

| Method | Endpoint                | Description                      |
| ------ | ----------------------- | -------------------------------- |
| GET    | `/api/tenants`          | Get tenants (super admin only)   |
| POST   | `/api/tenants`          | Create tenant (super admin only) |
| GET    | `/api/tenants/settings` | Get tenant settings              |
| PUT    | `/api/tenants/settings` | Update tenant settings           |
| POST   | `/api/tenants/switch`   | Switch active tenant             |

### Organizations

| Method | Endpoint                                   | Description              |
| ------ | ------------------------------------------ | ------------------------ |
| GET    | `/api/organizations`                       | Get user's organizations |
| POST   | `/api/organizations`                       | Create organization      |
| GET    | `/api/organizations/{id}`                  | Get organization details |
| PUT    | `/api/organizations/{id}`                  | Update organization      |
| DELETE | `/api/organizations/{id}`                  | Delete organization      |
| GET    | `/api/organizations/{id}/team`             | Get organization team    |
| POST   | `/api/organizations/{id}/invite`           | Invite team member       |
| DELETE | `/api/organizations/{id}/members/{userId}` | Remove team member       |

### Teams

| Method | Endpoint          | Description      |
| ------ | ----------------- | ---------------- |
| GET    | `/api/teams`      | Get user's teams |
| POST   | `/api/teams`      | Create team      |
| GET    | `/api/teams/{id}` | Get team details |
| PUT    | `/api/teams/{id}` | Update team      |
| DELETE | `/api/teams/{id}` | Delete team      |

### Admin

| Method | Endpoint                | Description                        |
| ------ | ----------------------- | ---------------------------------- |
| GET    | `/api/admin/users`      | Get all users (super admin only)   |
| GET    | `/api/admin/tenants`    | Get all tenants (super admin only) |
| GET    | `/api/admin/analytics`  | Get system analytics               |
| GET    | `/api/admin/audit-logs` | Get audit logs                     |

## Response Format

All API responses follow a consistent format:

### Success Response

```json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Operation completed successfully"
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

## Status Codes

| Code | Description           |
| ---- | --------------------- |
| 200  | Success               |
| 201  | Created               |
| 400  | Bad Request           |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Not Found             |
| 422  | Validation Error      |
| 500  | Internal Server Error |

## Rate Limiting

API requests are rate limited to prevent abuse:

- **Authentication endpoints:** 5 requests per minute
- **General endpoints:** 100 requests per minute
- **Admin endpoints:** 50 requests per minute

## Error Handling

The API uses standard HTTP status codes and returns detailed error messages:

```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters"
    }
  ]
}
```

## Pagination

List endpoints support pagination:

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```

## Filtering and Sorting

Many endpoints support filtering and sorting:

```bash
# Filter by status
GET /api/users?status=active

# Sort by creation date
GET /api/users?sort=createdAt&order=desc

# Search by name
GET /api/users?search=john

# Combine filters
GET /api/users?status=active&sort=createdAt&order=desc&search=john
```

## Webhooks

The API supports webhooks for real-time notifications:

- **User Events:** User registration, login, profile updates
- **Organization Events:** Organization creation, updates, member changes
- **Tenant Events:** Tenant creation, updates, subscription changes

## SDKs

Official SDKs are available for:

- **JavaScript/TypeScript:** `npm install @saasstarter/sdk`
- **Python:** `pip install saasstarter-sdk`
- **PHP:** `composer require saasstarter/sdk`

## Interactive Documentation

Visit `/api-docs` in your browser to access the interactive Swagger UI documentation where you can:

- Explore all available endpoints
- Test API calls directly in the browser
- View request/response schemas
- Download the OpenAPI specification

## Support

For API support and questions:

- **Email:** api-support@saasstarter.com
- **Documentation:** https://docs.saasstarter.com
- **GitHub:** https://github.com/saasstarter/api
