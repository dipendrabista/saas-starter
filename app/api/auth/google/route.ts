/**
 * Google OAuth Authentication API Route
 *
 * Handles Google OAuth authentication flow
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { jwtService } from '@/lib/auth/jwt.service';
import { getUserPermissions } from '@/lib/rbac/permission-service';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// Google OAuth verification function
async function verifyGoogleCode(
  code: string,
  clientRedirectUri?: string
): Promise<{
  email: string;
  name: string;
  picture?: string;
}> {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  // Use client-provided redirect URI (includes subdomain) or fallback to environment
  const origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  // For subdomain requests, use the main domain redirect URI
  // Google Console should have the main domain configured
  let redirectUri;
  if (clientRedirectUri && clientRedirectUri.includes('.localhost:3000')) {
    // Extract subdomain and use main domain redirect URI
    redirectUri =
      process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI ||
      'http://localhost:3000/api/auth/google/callback';
  } else {
    redirectUri =
      clientRedirectUri ||
      process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI ||
      origin;
  }

  if (!clientId || !clientSecret) {
    // Fallback to demo mode if credentials not configured
    return {
      email: 'demo@gmail.com',
      name: 'Demo User',
      picture: 'https://via.placeholder.com/150',
    };
  }

  // Exchange authorization code for access token
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code: code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    }),
    // Add timeout configuration
    signal: AbortSignal.timeout(10000), // 10 second timeout
  });

  if (!tokenResponse.ok) {
    throw new Error('Failed to exchange authorization code for token');
  }

  const tokenData = await tokenResponse.json();
  const { access_token } = tokenData;

  // Get user info from Google
  const userInfoResponse = await fetch(
    `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${access_token}`,
    {
      // Add timeout configuration
      signal: AbortSignal.timeout(10000), // 10 second timeout
    }
  );

  if (!userInfoResponse.ok) {
    throw new Error('Failed to fetch user info from Google');
  }

  const userInfo = await userInfoResponse.json();

  return {
    email: userInfo.email,
    name: userInfo.name,
    picture: userInfo.picture,
  };
}

// POST /api/auth/google - Handle Google OAuth callback
export async function POST(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    const body = await request.json();
    const { code, redirectUri: clientRedirectUri } = body;

    if (!code) {
      return NextResponse.json(
        { success: false, error: 'Missing Google OAuth authorization code' },
        { status: 400 }
      );
    }

    // Verify the Google OAuth code and get user info
    let googleUserInfo;
    try {
      // Check if this is a demo code (fallback mode)
      if (code === 'demo-code') {
        googleUserInfo = {
          email: 'demo@gmail.com',
          name: 'Demo User',
          picture: 'https://via.placeholder.com/150',
        };
      } else {
        googleUserInfo = await verifyGoogleCode(code, clientRedirectUri);
      }
    } catch (error) {
      logger.error('Google OAuth verification failed:', error as Error);
      return NextResponse.json(
        { success: false, error: 'Invalid Google OAuth code' },
        { status: 400 }
      );
    }

    const { email, name, picture } = googleUserInfo;

    // Check if user already exists
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        tenant: true,
      },
    });

    if (user) {
      // User exists, check if they're active
      if (!user.isActive) {
        // Create context with user info for failed login
        const failedContext = createAuditContextFromHeaders(request, user);
        await audit.logAuth(failedContext, AUDIT_EVENTS.AUTH.LOGIN_FAILED, {
          reason: 'Account inactive',
          email,
          provider: 'google',
          success: false,
        });

        return NextResponse.json(
          {
            success: false,
            error: 'Account is inactive. Please contact support.',
          },
          { status: 403 }
        );
      }

      // Check if tenant is active
      if (user.tenant && !user.tenant.isActive) {
        // Create context with user info for failed login
        const failedContext = createAuditContextFromHeaders(request, user);
        await audit.logAuth(failedContext, AUDIT_EVENTS.AUTH.LOGIN_FAILED, {
          reason: 'Tenant inactive',
          email,
          provider: 'google',
          tenantId: user.tenantId,
          tenantName: user.tenant.name,
          success: false,
        });

        return NextResponse.json(
          {
            success: false,
            error:
              'Your organization account has been deactivated. Please contact your administrator.',
          },
          { status: 403 }
        );
      }

      // Update last login time and ensure they have a tenant
      let updatedUser = user;
      if (!user.tenantId) {
        // Create a tenant with custom domain for existing user without tenant
        const emailPrefix = email ? email.split('@')[0] : 'user';
        const tenantSlug = (emailPrefix || 'user')
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '-');

        // Generate custom domain based on user's email domain
        const emailDomain = email ? email.split('@')[1] : 'example.com';
        const customDomain = `${tenantSlug}.${emailDomain}`;

        const tenant = await prisma.tenant.create({
          data: {
            name: `${user.name || 'User'}'s Tenant`,
            slug: tenantSlug,
            subdomain: tenantSlug, // Set subdomain for tenant redirection
            domain: customDomain, // Custom domain like client.govstream.ai
            isActive: true,
            subscription: 'FREE',
            trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days trial
          },
        });

        // Set role to TENANT_ADMIN for all Google OAuth users (they will be tenant admins)
        const userRole = 'tenant_admin';

        // Update user with tenant and assign role based on domain
        updatedUser = await prisma.user.update({
          where: { id: user.id },
          data: {
            lastLoginAt: new Date(),
            tenantId: tenant.id,
            role: userRole, // SUPER_ADMIN for main domain, TENANT_ADMIN for tenant subdomains
          },
          include: {
            tenant: true,
          },
        });
      } else {
        // Don't change existing user roles automatically
        // Only update last login time
        const shouldUpdateRole = false;
        const userRole = user.role;

        // Update last login time
        updatedUser = await prisma.user.update({
          where: { id: user.id },
          data: {
            lastLoginAt: new Date(),
          },
          include: {
            tenant: true,
          },
        });
      }

      // Log successful login with updated user context (including tenantId)
      const updatedContext = createAuditContextFromHeaders(
        request,
        updatedUser
      );
      await audit.logAuth(updatedContext, AUDIT_EVENTS.AUTH.LOGIN, {
        userId: updatedUser.id,
        userRole: updatedUser.role,
        provider: 'google',
        tenantName: updatedUser.tenant?.name,
      });

      // Fetch user permissions from database
      const userPerms = await getUserPermissions(updatedUser.id);

      // Generate JWT tokens using our JWT service with permissions
      const accessToken = jwtService.generateAccessToken({
        userId: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role,
        tenantId: updatedUser.tenantId || undefined,
        permissions: userPerms.permissions, // Add permissions array
      });

      const refreshToken = jwtService.generateRefreshToken({
        userId: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role,
        tenantId: updatedUser.tenantId || undefined,
      });

      // Check if user has any organizations in their tenant
      const hasOrganizations = await prisma.organization.count({
        where: { tenantId: updatedUser.tenantId },
      });

      const setupCompleted = hasOrganizations > 0;

      // Get tenant subdomain for redirection
      const userTenant = updatedUser.tenantId
        ? await prisma.tenant.findUnique({
            where: { id: updatedUser.tenantId },
            select: { subdomain: true },
          })
        : null;

      // Determine domain for existing users
      const host = request.headers.get('host') || '';
      const isMainDomain =
        host === 'localhost:3000' || host === '127.0.0.1:3000';

      // Extract subdomain from host
      const subdomain = host.includes('.localhost:3000')
        ? host.split('.localhost:3000')[0]
        : null;

      logger.info('Google OAuth - Domain detection:', {
        host,
        isMainDomain,
        subdomain,
        userRole: updatedUser.role,
        tenantSubdomain: userTenant?.subdomain,
      });

      // Handle redirect based on domain and user role
      const redirectParam = body.redirect;
      let redirectUrl;

      if (redirectParam) {
        // Use the redirect parameter if provided
        redirectUrl = redirectParam;
      } else if (updatedUser.role === 'super_admin') {
        // Super Admin can access any page - default to dashboard
        redirectUrl = '/dashboard';
      } else if (
        isMainDomain &&
        updatedUser.tenantId
      ) {
        // Any user with a tenant logging in on main domain - redirect to tenant subdomain with auth tokens
        const tenantSubdomain = userTenant?.subdomain;
        logger.info('Google OAuth - User on main domain:', {
          tenantSubdomain,
          hasTenant: !!tenantSubdomain,
        });

        if (tenantSubdomain) {
          // Redirect to tenant subdomain with auth tokens in URL
          const authParams = new URLSearchParams({
            access_token: accessToken,
            refresh_token: refreshToken,
            user_data: JSON.stringify({
              id: updatedUser.id,
              email: updatedUser.email,
              name: updatedUser.name,
              role: updatedUser.role,
              tenantId: updatedUser.tenantId,
            }),
            auth_timestamp: Date.now().toString(),
            auth_method: 'google',
          });
          redirectUrl = `http://${tenantSubdomain}.localhost:3000/auth/callback?${authParams.toString()}`;
          logger.info(
            'Google OAuth - Redirecting to tenant subdomain:',
            redirectUrl
          );
        } else {
          // No tenant found, go to setup
          redirectUrl = '/setup/organization';
          logger.info('Google OAuth - No tenant found, redirecting to setup');
        }
      } else if (
        subdomain &&
        updatedUser.tenantId
      ) {
        // Any user with a tenant logging in on subdomain - check if they belong to this tenant
        const tenantSubdomain = userTenant?.subdomain;
        logger.info('Google OAuth - User on subdomain:', {
          currentSubdomain: subdomain,
          userTenantSubdomain: tenantSubdomain,
          isCorrectTenant: subdomain === tenantSubdomain,
        });

        if (subdomain === tenantSubdomain) {
          // User belongs to this tenant, go to dashboard
          redirectUrl = '/dashboard';
          logger.info(
            'Google OAuth - User belongs to this tenant, redirecting to dashboard'
          );
        } else {
          // User doesn't belong to this tenant, redirect to their own tenant
          if (tenantSubdomain) {
            const authParams = new URLSearchParams({
              access_token: accessToken,
              refresh_token: refreshToken,
              user_data: JSON.stringify({
                id: updatedUser.id,
                email: updatedUser.email,
                name: updatedUser.name,
                role: updatedUser.role,
                tenantId: updatedUser.tenantId,
              }),
              auth_timestamp: Date.now().toString(),
              auth_method: 'google',
            });
            redirectUrl = `http://${tenantSubdomain}.localhost:3000/auth/callback?${authParams.toString()}`;
            logger.info(
              'Google OAuth - User belongs to different tenant, redirecting to their tenant:',
              redirectUrl
            );
          } else {
            // No tenant found, go to setup
            redirectUrl = '/setup/organization';
            logger.info('Google OAuth - No tenant found, redirecting to setup');
          }
        }
      } else if (!updatedUser.tenantId) {
        // User doesn't have a tenant - go to setup
        redirectUrl = '/setup/organization';
        logger.info('Google OAuth - User has no tenant, redirecting to setup');
      } else {
        // Default case - go to dashboard
        redirectUrl = '/dashboard';
      }

      logger.info('Google OAuth - Final response:', {
        redirectUrl,
        setupCompleted,
        userRole: updatedUser.role,
      });

      const response = NextResponse.json({
        success: true,
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          tenantId: updatedUser.tenantId,
          isActive: updatedUser.isActive,
          emailVerified: updatedUser.emailVerified,
          image: updatedUser.image,
          lastLoginAt: updatedUser.lastLoginAt,
        },
        accessToken,
        refreshToken,
        setupCompleted,
        redirectTo: redirectUrl,
        tenantSubdomain: userTenant?.subdomain,
        message: 'Login successful',
      });

      // Return response with tokens for localStorage authentication
      return response;
    } else {
      // User doesn't exist, create new user with their own tenant
      // Create a tenant with custom domain for the new user
      const emailPrefix = email ? email.split('@')[0] : 'user';
      const tenantSlug = (emailPrefix || 'user')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-');

      // Generate custom domain based on user's email domain
      const emailDomain = email ? email.split('@')[1] : 'example.com';
      const customDomain = `${tenantSlug}.${emailDomain}`;

      const tenant = await prisma.tenant.create({
        data: {
          name: `${name || 'User'}'s Tenant`,
          slug: tenantSlug,
          subdomain: tenantSlug, // Set subdomain for tenant redirection
          domain: customDomain, // Custom domain like client.govstream.ai
          isActive: true,
          subscription: 'FREE',
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days trial
        },
      });

      // Always assign TENANT_ADMIN role for new users (not SUPER_ADMIN)
      // Super Admin role should be manually assigned, not through regular signup
      const userRole = 'tenant_admin';

      // Create new user with domain-based role
      const newUser = await prisma.user.create({
        data: {
          name,
          email,
          password: '', // No password for OAuth users
          role: userRole, // SUPER_ADMIN for main domain, TENANT_ADMIN for tenant subdomains
          isActive: true,
          emailVerified: new Date(), // Google emails are pre-verified
          tenantId: tenant.id,
          image: picture,
        },
        include: {
          tenant: true,
        },
      });

      // Log user creation
      await audit.logUser(
        auditContext,
        AUDIT_EVENTS.USER.CREATED,
        newUser.id,
        newUser.name || 'Unknown User',
        {
          provider: 'google',
          email: newUser.email,
        }
      );

      // Log successful login with updated user context
      const newUserContext = createAuditContextFromHeaders(request, newUser);
      await audit.logAuth(newUserContext, AUDIT_EVENTS.AUTH.LOGIN, {
        userId: newUser.id,
        userRole: newUser.role,
        provider: 'google',
        isNewUser: true,
      });

      // Fetch user permissions from database
      const newUserPerms = await getUserPermissions(newUser.id);

      // Generate JWT tokens using our JWT service with permissions
      const accessToken = jwtService.generateAccessToken({
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role,
        tenantId: newUser.tenantId || undefined,
        permissions: newUserPerms.permissions, // Add permissions array
      });

      const refreshToken = jwtService.generateRefreshToken({
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role,
        tenantId: newUser.tenantId || undefined,
      });

      // Get tenant subdomain for redirection
      const newUserTenant = newUser.tenantId
        ? await prisma.tenant.findUnique({
            where: { id: newUser.tenantId },
            select: { subdomain: true },
          })
        : null;

      // Determine domain for new users
      const host = request.headers.get('host') || '';
      const isMainDomain =
        host === 'localhost:3000' || host === '127.0.0.1:3000';

      // Extract subdomain from host
      const subdomain = host.includes('.localhost:3000')
        ? host.split('.localhost:3000')[0]
        : null;

      logger.info('Google OAuth - New user domain detection:', {
        host,
        isMainDomain,
        subdomain,
        newUserTenantSubdomain: tenant.subdomain,
      });

      // Handle redirect based on domain and user role
      const redirectParam = body.redirect;
      let redirectUrl;

      if (redirectParam) {
        // Use the redirect parameter if provided
        redirectUrl = redirectParam;
      } else if (isMainDomain) {
        // New TENANT_ADMIN users on main domain - redirect to their tenant subdomain with auth tokens
        const authParams = new URLSearchParams({
          access_token: accessToken,
          refresh_token: refreshToken,
          user_data: JSON.stringify({
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
            tenantId: newUser.tenantId,
          }),
          auth_timestamp: Date.now().toString(),
          auth_method: 'google',
        });
        redirectUrl = `http://${tenant.subdomain}.localhost:3000/auth/callback?${authParams.toString()}`;
        logger.info(
          'Google OAuth - New user on main domain, redirecting to tenant subdomain:',
          redirectUrl
        );
      } else if (subdomain && subdomain === tenant.subdomain) {
        // New user logging in on their own subdomain - go to setup
        redirectUrl = '/setup/organization';
        logger.info(
          'Google OAuth - New user on their own subdomain, redirecting to setup'
        );
      } else {
        // New user logging in on wrong subdomain - redirect to their own subdomain
        const authParams = new URLSearchParams({
          access_token: accessToken,
          refresh_token: refreshToken,
          user_data: JSON.stringify({
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
            tenantId: newUser.tenantId,
          }),
          auth_timestamp: Date.now().toString(),
          auth_method: 'google',
        });
        redirectUrl = `http://${tenant.subdomain}.localhost:3000/auth/callback?${authParams.toString()}`;
        logger.info(
          'Google OAuth - New user on wrong subdomain, redirecting to their subdomain:',
          redirectUrl
        );
      }

      // Create response with HTTP-only cookies
      const response = NextResponse.json({
        success: true,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          tenantId: newUser.tenantId,
          isActive: newUser.isActive,
          emailVerified: newUser.emailVerified,
          image: newUser.image,
          lastLoginAt: newUser.lastLoginAt,
        },
        accessToken,
        refreshToken,
        setupCompleted: false, // New users need to complete setup
        redirectTo: redirectUrl,
        tenantSubdomain: newUserTenant?.subdomain,
        message: 'Account created and login successful',
      });

      // Set user email cookie for maintenance mode bypass checking
      if (newUser.email) {
        response.cookies.set('user_email', newUser.email, {
          httpOnly: false, // Allow client-side access for maintenance mode
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 7 * 24 * 60 * 60, // 7 days
          path: '/',
        });
      }

      // Return response with tokens for localStorage authentication
      return response;
    }
  } catch (error) {
    logger.error('Google OAuth error:', error as Error);
    return NextResponse.json(
      { success: false, error: 'Google authentication failed' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
