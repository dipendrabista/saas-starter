# 🔐 Authentication Module API Reference

Complete API documentation for the authentication and authorization system.

## 📋 Table of Contents

- [Authentication Endpoints](#authentication-endpoints)
- [Authorization Endpoints](#authorization-endpoints)
- [User Management Endpoints](#user-management-endpoints)
- [Role Management Endpoints](#role-management-endpoints)
- [Permission Management Endpoints](#permission-management-endpoints)
- [Project Management Endpoints](#project-management-endpoints)
- [Error Responses](#error-responses)
- [Authentication Headers](#authentication-headers)

## 🔑 Authentication Endpoints

### POST `/api/auth/login`

Authenticate a user and return JWT tokens.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "projectSlug": "my-project", // optional
  "organizationSlug": "my-org" // optional
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "projectId": "project-id",
    "organizationId": "org-id"
  },
  "message": "Login successful"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Invalid credentials",
  "details": [
    {
      "field": "email",
      "message": "Invalid email address",
      "code": "invalid_string"
    }
  ]
}
```

### POST `/api/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123",
  "projectSlug": "my-project", // optional
  "organizationSlug": "my-org", // optional
  "projectName": "My Project", // optional
  "organizationName": "My Organization" // optional
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "projectId": "project-id",
    "organizationId": "org-id"
  },
  "message": "Registration successful"
}
```

### POST `/api/auth/logout`

Logout the current user and clear tokens.

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### POST `/api/auth/refresh`

Refresh the access token using the refresh token.

**Response:**
```json
{
  "success": true,
  "accessToken": "new-jwt-token",
  "message": "Token refreshed successfully"
}
```

## 👥 User Management Endpoints

### GET `/api/users`

Get a list of users with optional filtering.

**Query Parameters:**
- `projectId` (string, optional): Filter by project
- `organizationId` (string, optional): Filter by organization
- `role` (string, optional): Filter by role
- `isActive` (boolean, optional): Filter by active status
- `search` (string, optional): Search by name or email
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 10)

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "user-id",
        "email": "user@example.com",
        "name": "John Doe",
        "isActive": true,
        "createdAt": "2024-01-01T00:00:00Z",
        "roles": ["user"],
        "permissions": ["user:read:own"]
      }
    ],
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

### GET `/api/users/:id`

Get a specific user by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "roles": [
      {
        "id": "role-id",
        "name": "User",
        "slug": "user",
        "assignedAt": "2024-01-01T00:00:00Z"
      }
    ],
    "permissions": [
      {
        "id": "permission-id",
        "name": "user:read:own",
        "resource": "user",
        "action": "read"
      }
    ]
  }
}
```

### POST `/api/users`

Create a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123",
  "projectId": "project-id",
  "organizationId": "org-id",
  "roles": ["user"],
  "permissions": ["user:read:own"],
  "isActive": true
}
```

### PUT `/api/users/:id`

Update an existing user.

**Request Body:**
```json
{
  "name": "John Updated",
  "email": "updated@example.com",
  "isActive": true,
  "roles": ["user", "editor"],
  "permissions": ["user:read:own", "content:write"]
}
```

### DELETE `/api/users/:id`

Delete a user.

**Response:**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

## 🛡️ Role Management Endpoints

### GET `/api/roles`

Get a list of roles.

**Query Parameters:**
- `projectId` (string, optional): Filter by project
- `organizationId` (string, optional): Filter by organization
- `isActive` (boolean, optional): Filter by active status

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "role-id",
      "name": "Administrator",
      "slug": "admin",
      "description": "Full system access",
      "isSystem": true,
      "isActive": true,
      "permissions": ["*"]
    }
  ]
}
```

### POST `/api/roles`

Create a new role.

**Request Body:**
```json
{
  "name": "Content Editor",
  "slug": "content-editor",
  "description": "Can edit content",
  "projectId": "project-id",
  "organizationId": "org-id",
  "permissions": ["content:read", "content:write"],
  "isSystem": false
}
```

### PUT `/api/roles/:id`

Update an existing role.

**Request Body:**
```json
{
  "name": "Senior Editor",
  "description": "Can edit and publish content",
  "permissions": ["content:read", "content:write", "content:publish"],
  "isActive": true
}
```

### DELETE `/api/roles/:id`

Delete a role.

**Response:**
```json
{
  "success": true,
  "message": "Role deleted successfully"
}
```

## 🔐 Permission Management Endpoints

### GET `/api/permissions`

Get a list of permissions.

**Query Parameters:**
- `projectId` (string, optional): Filter by project
- `resource` (string, optional): Filter by resource
- `action` (string, optional): Filter by action
- `isActive` (boolean, optional): Filter by active status

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "permission-id",
      "name": "user:read",
      "resource": "user",
      "action": "read",
      "description": "Read user information",
      "isSystem": true,
      "isActive": true
    }
  ]
}
```

### POST `/api/permissions`

Create a new permission.

**Request Body:**
```json
{
  "name": "content:publish",
  "resource": "content",
  "action": "publish",
  "description": "Publish content",
  "projectId": "project-id",
  "conditions": {
    "status": "draft"
  },
  "isSystem": false
}
```

## 🏢 Project Management Endpoints

### GET `/api/projects`

Get a list of projects.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "project-id",
      "name": "My Project",
      "slug": "my-project",
      "description": "Project description",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "userCount": 25,
      "roleCount": 5,
      "permissionCount": 20
    }
  ]
}
```

### POST `/api/projects`

Create a new project.

**Request Body:**
```json
{
  "name": "New Project",
  "slug": "new-project",
  "description": "Project description",
  "settings": {
    "allowSelfRegistration": true,
    "requireEmailVerification": false,
    "defaultRole": "user",
    "features": ["auth", "subscriptions"]
  }
}
```

### GET `/api/projects/:id`

Get a specific project with details.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "project-id",
    "name": "My Project",
    "slug": "my-project",
    "description": "Project description",
    "settings": {
      "allowSelfRegistration": true,
      "requireEmailVerification": false,
      "defaultRole": "user",
      "features": ["auth", "subscriptions"]
    },
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "users": [...],
    "roles": [...],
    "permissions": [...]
  }
}
```

## 🚨 Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": [
    {
      "field": "fieldName",
      "message": "Field-specific error message",
      "code": "VALIDATION_ERROR"
    }
  ]
}
```

### Common Error Codes

- `UNAUTHORIZED` (401): Authentication required
- `FORBIDDEN` (403): Insufficient permissions
- `NOT_FOUND` (404): Resource not found
- `VALIDATION_ERROR` (400): Input validation failed
- `CONFLICT` (409): Resource already exists
- `INTERNAL_ERROR` (500): Server error

## 🔐 Authentication Headers

For protected endpoints, include the JWT token in the Authorization header:

```
Authorization: Bearer <jwt-token>
```

Or use HTTP-only cookies (automatically handled by the browser):

```
Cookie: auth-token=<jwt-token>; refresh-token=<refresh-token>
```

## 📝 Example Usage

### JavaScript/TypeScript

```typescript
// Login
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const { user, accessToken } = await loginResponse.json();

// Get users (with authentication)
const usersResponse = await fetch('/api/users', {
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
});

const { data } = await usersResponse.json();
```

### cURL

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Get users
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer <jwt-token>"
```

## 🔧 Rate Limiting

API endpoints are rate-limited to prevent abuse:

- Authentication endpoints: 5 requests per minute per IP
- User management: 100 requests per minute per user
- Role/Permission management: 50 requests per minute per user

## 📊 Monitoring

All API calls are logged and can be monitored through:

- Application logs
- Database audit trails
- External monitoring services (Sentry, etc.)

---

**Note**: This API reference covers the core authentication and authorization endpoints. Additional endpoints may be available depending on your specific implementation.
