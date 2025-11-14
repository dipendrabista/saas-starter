/**
 * Test Permissions API Script
 * 
 * This script tests the permissions API endpoint with a valid user.
 */

const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();

async function testPermissionsAPI() {
  try {
    console.log('🧪 Testing permissions API...');

    // Get a super admin user
    const user = await prisma.user.findFirst({
      where: { role: 'super_admin' },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!user) {
      console.log('❌ No super admin user found');
      return;
    }

    console.log(`✅ Found user: ${user.email}`);

    // Create a JWT token with proper issuer and audience
    const secret = process.env.AUTH_SECRET || 'your-super-secret-jwt-key-here';
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
      },
      secret,
      { 
        expiresIn: '24h',
        issuer: 'saas-starter',
        audience: 'saas-starter-users'
      }
    );

    console.log('🔑 Generated JWT token');

    // Test the API endpoint
    const response = await fetch('http://localhost:3000/api/rbac/user-permissions', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`📡 API Response Status: ${response.status}`);

    if (response.ok) {
      const data = await response.json();
      console.log('✅ API Response:', {
        success: data.success,
        userId: data.data?.userId,
        role: data.data?.role,
        permissions: data.data?.permissions?.slice(0, 5), // Show first 5 permissions
        totalPermissions: data.data?.permissions?.length,
        isSuper: data.data?.isSuper,
        hasRBAC: data.data?.hasRBAC,
        hasAudit: data.data?.hasAudit,
      });

      // Check if feature flags permissions are included
      const featureFlagsPerms = data.data?.permissions?.filter((p) => 
        p.includes('feature_flags')
      );
      console.log('🎛️  Feature Flags Permissions:', featureFlagsPerms);
    } else {
      const errorText = await response.text();
      console.log('❌ API Error:', errorText);
    }

  } catch (error) {
    console.error('❌ Error testing permissions API:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testPermissionsAPI();
