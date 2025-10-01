import { NextRequest, NextResponse } from 'next/server';

// Mock database - In production, this would be replaced with actual database calls
let roles = [
  {
    id: '1',
    name: 'ADMIN',
    description: 'Full system access with all permissions',
    permissions: [
      'user.create',
      'user.read',
      'user.update',
      'user.delete',
      'role.manage',
      'system.settings',
    ],
    userCount: 1,
    isSystem: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'USER',
    description: 'Standard user with basic permissions',
    permissions: ['profile.read', 'profile.update'],
    userCount: 2,
    isSystem: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '3',
    name: 'MODERATOR',
    description: 'Can manage content and moderate users',
    permissions: ['user.read', 'content.manage', 'reports.manage'],
    userCount: 0,
    isSystem: false,
    createdAt: '2024-01-10T00:00:00Z',
  },
];

// Available permissions
const availablePermissions = [
  'user.create',
  'user.read',
  'user.update',
  'user.delete',
  'profile.read',
  'profile.update',
  'role.manage',
  'content.manage',
  'reports.manage',
  'system.settings',
];

// GET /api/admin/roles - Get all roles
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const isSystem = searchParams.get('isSystem');

    let filteredRoles = [...roles];

    // Apply filters
    if (search) {
      filteredRoles = filteredRoles.filter(
        (role) =>
          role.name.toLowerCase().includes(search.toLowerCase()) ||
          role.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (isSystem !== null && isSystem !== undefined) {
      const isSystemBool = isSystem === 'true';
      filteredRoles = filteredRoles.filter((role) => role.isSystem === isSystemBool);
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedRoles = filteredRoles.slice(startIndex, endIndex);

    // Calculate stats
    const stats = {
      total: roles.length,
      system: roles.filter((r) => r.isSystem).length,
      custom: roles.filter((r) => !r.isSystem).length,
      totalPermissions: new Set(roles.flatMap((r) => r.permissions)).size,
    };

    return NextResponse.json({
      success: true,
      data: {
        roles: paginatedRoles,
        pagination: {
          page,
          limit,
          total: filteredRoles.length,
          totalPages: Math.ceil(filteredRoles.length / limit),
        },
        stats,
        availablePermissions,
      },
    });
  } catch (error) {
    console.error('Error fetching roles:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch roles' },
      { status: 500 }
    );
  }
}

// POST /api/admin/roles - Create new role
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, permissions } = body;

    // Validation
    if (!name || !description || !permissions || !Array.isArray(permissions)) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if role already exists
    const existingRole = roles.find((r) => r.name.toUpperCase() === name.toUpperCase());
    if (existingRole) {
      return NextResponse.json(
        { success: false, error: 'Role with this name already exists' },
        { status: 400 }
      );
    }

    // Validate permissions
    const invalidPermissions = permissions.filter(
      (p: string) => !availablePermissions.includes(p)
    );
    if (invalidPermissions.length > 0) {
      return NextResponse.json(
        { success: false, error: `Invalid permissions: ${invalidPermissions.join(', ')}` },
        { status: 400 }
      );
    }

    // Create new role
    const newRole = {
      id: (roles.length + 1).toString(),
      name: name.toUpperCase(),
      description,
      permissions,
      userCount: 0,
      isSystem: false,
      createdAt: new Date().toISOString(),
    };

    roles.push(newRole);

    return NextResponse.json({
      success: true,
      data: newRole,
      message: 'Role created successfully',
    });
  } catch (error) {
    console.error('Error creating role:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create role' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/roles - Update role
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, description, permissions } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Role ID is required' },
        { status: 400 }
      );
    }

    const roleIndex = roles.findIndex((r) => r.id === id);
    if (roleIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Role not found' },
        { status: 404 }
      );
    }

    // Prevent updating system roles
    if (roles[roleIndex].isSystem) {
      return NextResponse.json(
        { success: false, error: 'Cannot modify system roles' },
        { status: 400 }
      );
    }

    // Check if name is already taken by another role
    if (name && name.toUpperCase() !== roles[roleIndex].name) {
      const existingRole = roles.find(
        (r) => r.name.toUpperCase() === name.toUpperCase() && r.id !== id
      );
      if (existingRole) {
        return NextResponse.json(
          { success: false, error: 'Role name already taken' },
          { status: 400 }
        );
      }
    }

    // Validate permissions if provided
    if (permissions && Array.isArray(permissions)) {
      const invalidPermissions = permissions.filter(
        (p: string) => !availablePermissions.includes(p)
      );
      if (invalidPermissions.length > 0) {
        return NextResponse.json(
          { success: false, error: `Invalid permissions: ${invalidPermissions.join(', ')}` },
          { status: 400 }
        );
      }
    }

    // Update role
    roles[roleIndex] = {
      ...roles[roleIndex],
      ...(name && { name: name.toUpperCase() }),
      ...(description && { description }),
      ...(permissions && { permissions }),
    };

    return NextResponse.json({
      success: true,
      data: roles[roleIndex],
      message: 'Role updated successfully',
    });
  } catch (error) {
    console.error('Error updating role:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update role' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/roles - Delete role
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Role ID is required' },
        { status: 400 }
      );
    }

    const roleIndex = roles.findIndex((r) => r.id === id);
    if (roleIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Role not found' },
        { status: 404 }
      );
    }

    // Prevent deleting system roles
    if (roles[roleIndex].isSystem) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete system roles' },
        { status: 400 }
      );
    }

    // Check if role is assigned to users
    if (roles[roleIndex].userCount > 0) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete role that is assigned to users' },
        { status: 400 }
      );
    }

    roles.splice(roleIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'Role deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting role:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete role' },
      { status: 500 }
    );
  }
}
