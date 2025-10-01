import { NextRequest, NextResponse } from 'next/server';

// Mock database - In production, this would be replaced with actual database calls
let permissions = [
  {
    id: '1',
    name: 'user.create',
    description: 'Create new users',
    category: 'User Management',
    roles: ['ADMIN'],
    isSystem: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'user.read',
    description: 'View user information',
    category: 'User Management',
    roles: ['ADMIN', 'MODERATOR'],
    isSystem: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '3',
    name: 'user.update',
    description: 'Update user information',
    category: 'User Management',
    roles: ['ADMIN'],
    isSystem: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '4',
    name: 'user.delete',
    description: 'Delete users',
    category: 'User Management',
    roles: ['ADMIN'],
    isSystem: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '5',
    name: 'profile.read',
    description: 'View own profile',
    category: 'Profile',
    roles: ['USER', 'ADMIN', 'MODERATOR'],
    isSystem: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '6',
    name: 'profile.update',
    description: 'Update own profile',
    category: 'Profile',
    roles: ['USER', 'ADMIN', 'MODERATOR'],
    isSystem: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '7',
    name: 'role.manage',
    description: 'Manage roles and permissions',
    category: 'Role Management',
    roles: ['ADMIN'],
    isSystem: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '8',
    name: 'content.manage',
    description: 'Manage content and posts',
    category: 'Content',
    roles: ['MODERATOR', 'ADMIN'],
    isSystem: false,
    createdAt: '2024-01-10T00:00:00Z',
  },
  {
    id: '9',
    name: 'reports.manage',
    description: 'Manage reports and analytics',
    category: 'Reports',
    roles: ['MODERATOR', 'ADMIN'],
    isSystem: false,
    createdAt: '2024-01-10T00:00:00Z',
  },
  {
    id: '10',
    name: 'system.settings',
    description: 'Access system settings',
    category: 'System',
    roles: ['ADMIN'],
    isSystem: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
];

// Available categories
const availableCategories = [
  'User Management',
  'Profile',
  'Role Management',
  'Content',
  'Reports',
  'System',
  'Billing',
  'Analytics',
];

// Available roles
const availableRoles = ['ADMIN', 'USER', 'MODERATOR'];

// GET /api/admin/permissions - Get all permissions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const isSystem = searchParams.get('isSystem');

    let filteredPermissions = [...permissions];

    // Apply filters
    if (search) {
      filteredPermissions = filteredPermissions.filter(
        (permission) =>
          permission.name.toLowerCase().includes(search.toLowerCase()) ||
          permission.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category) {
      filteredPermissions = filteredPermissions.filter(
        (permission) => permission.category === category
      );
    }

    if (isSystem !== null && isSystem !== undefined) {
      const isSystemBool = isSystem === 'true';
      filteredPermissions = filteredPermissions.filter(
        (permission) => permission.isSystem === isSystemBool
      );
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedPermissions = filteredPermissions.slice(startIndex, endIndex);

    // Calculate stats
    const stats = {
      total: permissions.length,
      system: permissions.filter((p) => p.isSystem).length,
      custom: permissions.filter((p) => !p.isSystem).length,
      categories: availableCategories.length,
    };

    // Group by category for easier frontend handling
    const permissionsByCategory = availableCategories.map((cat) => ({
      category: cat,
      permissions: permissions.filter((p) => p.category === cat),
      count: permissions.filter((p) => p.category === cat).length,
    }));

    return NextResponse.json({
      success: true,
      data: {
        permissions: paginatedPermissions,
        pagination: {
          page,
          limit,
          total: filteredPermissions.length,
          totalPages: Math.ceil(filteredPermissions.length / limit),
        },
        stats,
        permissionsByCategory,
        availableCategories,
        availableRoles,
      },
    });
  } catch (error) {
    console.error('Error fetching permissions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch permissions' },
      { status: 500 }
    );
  }
}

// POST /api/admin/permissions - Create new permission
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, category, roles } = body;

    // Validation
    if (!name || !description || !category || !roles || !Array.isArray(roles)) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if permission already exists
    const existingPermission = permissions.find((p) => p.name === name);
    if (existingPermission) {
      return NextResponse.json(
        { success: false, error: 'Permission with this name already exists' },
        { status: 400 }
      );
    }

    // Validate category
    if (!availableCategories.includes(category)) {
      return NextResponse.json(
        { success: false, error: `Invalid category: ${category}` },
        { status: 400 }
      );
    }

    // Validate roles
    const invalidRoles = roles.filter((r: string) => !availableRoles.includes(r));
    if (invalidRoles.length > 0) {
      return NextResponse.json(
        { success: false, error: `Invalid roles: ${invalidRoles.join(', ')}` },
        { status: 400 }
      );
    }

    // Create new permission
    const newPermission = {
      id: (permissions.length + 1).toString(),
      name,
      description,
      category,
      roles,
      isSystem: false,
      createdAt: new Date().toISOString(),
    };

    permissions.push(newPermission);

    return NextResponse.json({
      success: true,
      data: newPermission,
      message: 'Permission created successfully',
    });
  } catch (error) {
    console.error('Error creating permission:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create permission' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/permissions - Update permission
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, description, category, roles } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Permission ID is required' },
        { status: 400 }
      );
    }

    const permissionIndex = permissions.findIndex((p) => p.id === id);
    if (permissionIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Permission not found' },
        { status: 404 }
      );
    }

    // Prevent updating system permissions
    if (permissions[permissionIndex].isSystem) {
      return NextResponse.json(
        { success: false, error: 'Cannot modify system permissions' },
        { status: 400 }
      );
    }

    // Check if name is already taken by another permission
    if (name && name !== permissions[permissionIndex].name) {
      const existingPermission = permissions.find((p) => p.name === name && p.id !== id);
      if (existingPermission) {
        return NextResponse.json(
          { success: false, error: 'Permission name already taken' },
          { status: 400 }
        );
      }
    }

    // Validate category if provided
    if (category && !availableCategories.includes(category)) {
      return NextResponse.json(
        { success: false, error: `Invalid category: ${category}` },
        { status: 400 }
      );
    }

    // Validate roles if provided
    if (roles && Array.isArray(roles)) {
      const invalidRoles = roles.filter((r: string) => !availableRoles.includes(r));
      if (invalidRoles.length > 0) {
        return NextResponse.json(
          { success: false, error: `Invalid roles: ${invalidRoles.join(', ')}` },
          { status: 400 }
        );
      }
    }

    // Update permission
    permissions[permissionIndex] = {
      ...permissions[permissionIndex],
      ...(name && { name }),
      ...(description && { description }),
      ...(category && { category }),
      ...(roles && { roles }),
    };

    return NextResponse.json({
      success: true,
      data: permissions[permissionIndex],
      message: 'Permission updated successfully',
    });
  } catch (error) {
    console.error('Error updating permission:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update permission' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/permissions - Delete permission
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Permission ID is required' },
        { status: 400 }
      );
    }

    const permissionIndex = permissions.findIndex((p) => p.id === id);
    if (permissionIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Permission not found' },
        { status: 404 }
      );
    }

    // Prevent deleting system permissions
    if (permissions[permissionIndex].isSystem) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete system permissions' },
        { status: 400 }
      );
    }

    permissions.splice(permissionIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'Permission deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting permission:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete permission' },
      { status: 500 }
    );
  }
}
