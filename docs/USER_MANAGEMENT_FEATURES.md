# User Management Features

## Overview

This document describes the user management features implemented in the application, including admin protection, user deactivation, and login restrictions.

## Features Implemented

### 1. Admin Account Protection

#### Profile Page Delete Protection

- **Location**: `/profile` page
- **Feature**: Admin users cannot delete their own accounts
- **Implementation**:
  - Delete button is disabled for admin users
  - Shows tooltip: "Admin accounts cannot be deleted"
  - Displays error message if admin tries to delete account
  - Error: "Admin accounts cannot be deleted. Please contact system administrator."

#### User Management Delete Protection

- **Location**: `/admin/users` page
- **Feature**: Admin users cannot be deleted by other admins
- **Implementation**:
  - Delete button is disabled and grayed out for admin users
  - Shows tooltip: "Admin users cannot be deleted"
  - API returns error: "Cannot delete admin users. Use deactivation instead."

### 2. User Deactivation System

#### Admin Can Deactivate Users

- **Location**: `/admin/users` page
- **Feature**: Admins can deactivate/activate users by clicking the status dot
- **Implementation**:
  - Click the green/red status dot to toggle user status
  - Green dot = Active user
  - Red dot = Inactive user
  - Changes are saved immediately via API

#### User Status Display

- **Active Users**: Green dot, can login
- **Inactive Users**: Red dot, cannot login
- **Visual Indicator**: Status dot is clickable with hover tooltip

### 3. Login Restrictions for Inactive Users

#### Authentication Blocking

- **Location**: Login system (`/auth/login`)
- **Feature**: Inactive users cannot login to the application
- **Implementation**:
  - Login system checks `isActive` status before allowing login
  - Returns error: "Your account has been deactivated. Please contact administrator."
  - Error type: "Account deactivated"

#### Test Users Available

1. **Active Users**:
   - `test@example.com` / `password123` (USER role)
   - `admin@example.com` / `password123` (TENANT_ADMIN role)
   - `punojbista55@gmail.com` / `Dipen@455` (USER role)

2. **Inactive User**:
   - `inactive@example.com` / `password123` (USER role, inactive)

## API Endpoints

### User Management API (`/api/admin/users`)

- **GET**: Fetch users with filters (search, role, status)
- **POST**: Create new users
- **PUT**: Update user information and status
- **DELETE**: Delete users (admin protection included)

### User Profile API (`/api/user/delete-account`)

- **DELETE**: Delete user account (admin protection included)

## Security Features

### Admin Protection

- Admins cannot delete themselves from profile page
- Admins cannot be deleted by other admins
- Admin accounts are protected at both frontend and backend levels

### User Deactivation

- Admins can deactivate users without deleting them
- Deactivated users cannot login
- User data is preserved when deactivated

### Login Security

- Active status is checked during authentication
- Inactive users receive clear error messages
- No sensitive information is exposed in error messages

## Usage Examples

### For Admins

1. **Deactivate a User**:
   - Go to User Management page
   - Find the user you want to deactivate
   - Click the green status dot to make it red (inactive)

2. **Activate a User**:
   - Go to User Management page
   - Find the inactive user (red dot)
   - Click the red status dot to make it green (active)

3. **Delete a Regular User**:
   - Go to User Management page
   - Find a non-admin user
   - Click the "Delete" button (only available for non-admin users)

### For Regular Users

1. **Delete Your Account**:
   - Go to Profile page
   - Scroll to "Delete Account" section
   - Click "Delete Account" button (not available for admins)

### Testing Inactive User Login

1. **Try to Login as Inactive User**:
   - Go to login page
   - Use credentials: `inactive@example.com` / `password123`
   - You should see error: "Your account has been deactivated"

## Error Messages

### Profile Page

- **Admin Delete Attempt**: "Admin accounts cannot be deleted. Please contact system administrator."

### User Management

- **Admin Delete Attempt**: "Admin users cannot be deleted"
- **Delete Admin User**: "Cannot delete admin users. Use deactivation instead."

### Login System

- **Inactive User Login**: "Your account has been deactivated. Please contact administrator."

## Technical Implementation

### Frontend

- React state management for user status
- Real-time API calls for status updates
- Conditional rendering based on user role
- Toast notifications for user feedback

### Backend

- API route protection for admin operations
- User status validation in authentication
- Mock database with user status tracking
- Error handling with appropriate HTTP status codes

### Database Schema

```typescript
interface User {
  id: string;
  name: string;
  email: string;
  role: 'TENANT_ADMIN' | 'USER' | 'MODERATOR';
  isActive: boolean; // Key field for deactivation
  // ... other fields
}
```

## Future Enhancements

1. **Bulk Operations**: Allow admins to deactivate multiple users at once
2. **Audit Logging**: Track who deactivated/activated users and when
3. **Email Notifications**: Send emails when users are deactivated
4. **Temporary Deactivation**: Add expiration dates for deactivation
5. **Role-based Deactivation**: Different rules for different user roles
