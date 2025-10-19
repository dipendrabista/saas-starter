/**
 * Email Verification API Handler
 *
 * API route handlers for email verification system
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  EmailVerificationConfig,
  EmailVerificationApiResponse,
  EmailVerificationService,
  EmailVerificationRequest,
  RateLimitInfo,
} from './types';
import { EmailVerificationUtils } from './utils';
import { sendVerificationEmail } from './email-service';
import { logger } from '@/lib/logger';

/**
 * Email Verification API handler factory
 */
export function createEmailVerificationHandler(
  userService?: EmailVerificationService
) {
  return async function handleEmailVerification(
    request: NextRequest,
    config?: EmailVerificationConfig
  ): Promise<NextResponse<EmailVerificationApiResponse>> {
    try {
      const body = await request.json();
      const {
        email,
        userId,
        resend = false,
      } = body as EmailVerificationRequest;

      if (!email) {
        return NextResponse.json(
          { success: false, error: 'Email is required' },
          { status: 400 }
        );
      }

      const sanitizedEmail = EmailVerificationUtils.sanitizeEmail(email);

      if (!EmailVerificationUtils.isValidEmail(sanitizedEmail)) {
        return NextResponse.json(
          { success: false, error: 'Invalid email format' },
          { status: 400 }
        );
      }

      const verificationConfig =
        config || EmailVerificationUtils.createConfigFromEnv();

      // If no user service provided, return basic response
      if (!userService) {
        return NextResponse.json({
          success: true,
          message: 'Email verification system not configured',
          data: {
            isVerified: false,
            isPending: true,
          },
        });
      }

      // Check rate limiting
      const rateLimitInfo = await userService.getRateLimitInfo(sanitizedEmail);
      const rateLimitCheck = EmailVerificationUtils.checkRateLimit(
        rateLimitInfo,
        verificationConfig.maxResendAttempts,
        verificationConfig.resendCooldownMinutes
      );

      if (!rateLimitCheck.isAllowed) {
        return NextResponse.json(
          {
            success: false,
            error: rateLimitCheck.error,
            data: {
              canResend: false,
              resendCooldown: rateLimitCheck.retryAfter,
            },
          },
          { status: 429 }
        );
      }

      // Find or create user
      let user = await userService.findUserByEmail(sanitizedEmail);

      if (!user) {
        if (!userId) {
          return NextResponse.json(
            { success: false, error: 'User not found and userId not provided' },
            { status: 404 }
          );
        }

        user = await userService.createUser({
          id: userId,
          email: sanitizedEmail,
          isVerified: false,
        });
      }

      // Check if user is already verified
      if (user.isVerified) {
        return NextResponse.json({
          success: true,
          message: 'Email is already verified',
          data: {
            isVerified: true,
            isPending: false,
          },
        });
      }

      // Handle resend request
      if (resend) {
        // Check for existing pending token
        const existingToken = await userService.findVerificationToken(
          await getLatestTokenForUser(userService, user.id)
        );

        if (
          existingToken &&
          !existingToken.usedAt &&
          existingToken.expiresAt > new Date()
        ) {
          // Token is still valid, don't create a new one
          return NextResponse.json({
            success: true,
            message:
              'Verification email already sent. Please check your inbox.',
            data: {
              isVerified: false,
              isPending: true,
              canResend: false,
              resendCooldown: EmailVerificationUtils.getTimeUntilNextAttempt(
                rateLimitInfo,
                verificationConfig.resendCooldownMinutes
              ),
            },
          });
        }
      }

      // Generate new verification token
      const tokenData = EmailVerificationUtils.generateVerificationToken(
        user.id,
        sanitizedEmail,
        verificationConfig
      );

      const verificationToken =
        await userService.createVerificationToken(tokenData);

      // Send verification email
      try {
        await sendVerificationEmail({
          email: sanitizedEmail,
          name: user.name || 'User',
          verificationUrl: EmailVerificationUtils.generateVerificationUrl(
            verificationToken.token,
            verificationConfig.baseUrl
          ),
          token: verificationToken.token,
          expiresAt: verificationToken.expiresAt,
          baseUrl: verificationConfig.baseUrl,
        });
      } catch (emailError) {
        logger.error('Failed to send verification email:', emailError);
        return NextResponse.json(
          { success: false, error: 'Failed to send verification email' },
          { status: 500 }
        );
      }

      // Update rate limit info
      const updatedRateLimitInfo = EmailVerificationUtils.updateRateLimitInfo(
        rateLimitInfo,
        verificationConfig.maxResendAttempts,
        verificationConfig.resendCooldownMinutes
      );
      await userService.updateRateLimitInfo(
        sanitizedEmail,
        updatedRateLimitInfo
      );

      return NextResponse.json({
        success: true,
        message: 'Verification email sent successfully',
        data: {
          tokenId: verificationToken.id,
          expiresAt: verificationToken.expiresAt.toISOString(),
          isVerified: false,
          isPending: true,
          canResend: true,
          resendCooldown: 0,
        },
      });
    } catch (error) {
      logger.error('Email verification error:', error as Error);

      const errorMessage =
        (error as any)?.message || 'Email verification failed';

      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 500 }
      );
    }
  };
}

/**
 * Verify email token handler
 */
export function createEmailVerificationVerifyHandler(
  userService?: EmailVerificationService
) {
  return async function handleEmailVerificationVerify(
    request: NextRequest,
    config?: EmailVerificationConfig
  ): Promise<NextResponse<EmailVerificationApiResponse>> {
    try {
      const { searchParams } = new URL(request.url);
      const token = searchParams.get('token');

      if (!token) {
        return NextResponse.json(
          { success: false, error: 'Verification token is required' },
          { status: 400 }
        );
      }

      if (!userService) {
        return NextResponse.json(
          { success: false, error: 'Email verification system not configured' },
          { status: 500 }
        );
      }

      // Find verification token
      const verificationToken = await userService.findVerificationToken(token);

      if (!verificationToken) {
        return NextResponse.json(
          { success: false, error: 'Invalid verification token' },
          { status: 400 }
        );
      }

      // Validate token
      const validation =
        EmailVerificationUtils.validateToken(verificationToken);
      if (!validation.isValid) {
        return NextResponse.json(
          { success: false, error: validation.error },
          { status: 400 }
        );
      }

      // Find user
      const user = await userService.findUserById(verificationToken.userId);
      if (!user) {
        return NextResponse.json(
          { success: false, error: 'User not found' },
          { status: 404 }
        );
      }

      // Check if user is already verified
      if (user.isVerified) {
        return NextResponse.json({
          success: true,
          message: 'Email is already verified',
          data: {
            isVerified: true,
            isPending: false,
          },
        });
      }

      // Mark token as used
      await userService.updateVerificationToken(verificationToken.id, {
        usedAt: new Date(),
        updatedAt: new Date(),
      });

      // Mark user as verified
      await userService.updateUser(user.id, {
        isVerified: true,
        emailVerifiedAt: new Date(),
        updatedAt: new Date(),
      });

      return NextResponse.json({
        success: true,
        message: 'Email verified successfully',
        data: {
          isVerified: true,
          isPending: false,
        },
      });
    } catch (error) {
      logger.error('Email verification error:', error as Error);

      const errorMessage =
        (error as any)?.message || 'Email verification failed';

      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 500 }
      );
    }
  };
}

/**
 * Check verification status handler
 */
export function createEmailVerificationStatusHandler(
  userService?: EmailVerificationService
) {
  return async function handleEmailVerificationStatus(
    request: NextRequest
  ): Promise<NextResponse<EmailVerificationApiResponse>> {
    try {
      const { searchParams } = new URL(request.url);
      const email = searchParams.get('email');
      const userId = searchParams.get('userId');

      if (!email && !userId) {
        return NextResponse.json(
          { success: false, error: 'Email or userId is required' },
          { status: 400 }
        );
      }

      if (!userService) {
        return NextResponse.json(
          { success: false, error: 'Email verification system not configured' },
          { status: 500 }
        );
      }

      let user;
      if (userId) {
        user = await userService.findUserById(userId);
      } else if (email) {
        const sanitizedEmail = EmailVerificationUtils.sanitizeEmail(email);
        user = await userService.findUserByEmail(sanitizedEmail);
      }

      if (!user) {
        return NextResponse.json(
          { success: false, error: 'User not found' },
          { status: 404 }
        );
      }

      // Check for pending verification tokens
      const pendingToken = await userService.findVerificationToken(
        await getLatestTokenForUser(userService, user.id)
      );

      const isPending =
        !user.isVerified &&
        pendingToken &&
        !pendingToken.usedAt &&
        pendingToken.expiresAt > new Date();

      return NextResponse.json({
        success: true,
        message: 'Verification status retrieved',
        data: {
          isVerified: user.isVerified,
          isPending,
          email: user.email,
          emailVerifiedAt: user.emailVerifiedAt?.toISOString(),
        },
      });
    } catch (error) {
      logger.error('Email verification status error:', error as Error);

      const errorMessage =
        (error as any)?.message || 'Failed to get verification status';

      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 500 }
      );
    }
  };
}

/**
 * Helper function to get latest token for user
 */
async function getLatestTokenForUser(
  userService: EmailVerificationService,
  userId: string
): Promise<string> {
  // This is a simplified implementation
  // In a real implementation, you'd query for the latest token
  // For now, we'll return a placeholder
  return `latest_token_for_${userId}`;
}

/**
 * Middleware for validating email verification requests
 */
export function validateEmailVerificationRequest(request: NextRequest): {
  isValid: boolean;
  error?: string;
} {
  const contentType = request.headers.get('content-type');

  if (!contentType?.includes('application/json')) {
    return { isValid: false, error: 'Content-Type must be application/json' };
  }

  return { isValid: true };
}

/**
 * CORS headers for email verification API
 */
export const EMAIL_VERIFICATION_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

/**
 * Handle CORS preflight requests
 */
export function handleCORS(request: NextRequest): NextResponse | null {
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 200,
      headers: EMAIL_VERIFICATION_CORS_HEADERS,
    });
  }

  return null;
}

/**
 * Complete email verification API route handler
 */
export async function handleEmailVerificationRoute(
  request: NextRequest,
  userService?: EmailVerificationService,
  config?: EmailVerificationConfig
): Promise<NextResponse<EmailVerificationApiResponse>> {
  // Handle CORS
  const corsResponse = handleCORS(request);
  if (corsResponse) return corsResponse;

  // Validate request
  const validation = validateEmailVerificationRequest(request);
  if (!validation.isValid) {
    return NextResponse.json(
      { success: false, error: validation.error },
      { status: 400 }
    );
  }

  // Route based on method
  if (request.method === 'POST') {
    const handler = createEmailVerificationHandler(userService);
    return handler(request, config);
  } else if (request.method === 'GET') {
    const handler = createEmailVerificationStatusHandler(userService);
    return handler(request);
  } else {
    return NextResponse.json(
      { success: false, error: 'Method not allowed' },
      { status: 405 }
    );
  }
}

/**
 * Email verification verify route handler
 */
export async function handleEmailVerificationVerifyRoute(
  request: NextRequest,
  userService?: EmailVerificationService,
  config?: EmailVerificationConfig
): Promise<NextResponse<EmailVerificationApiResponse>> {
  // Handle CORS
  const corsResponse = handleCORS(request);
  if (corsResponse) return corsResponse;

  if (request.method !== 'GET') {
    return NextResponse.json(
      { success: false, error: 'Method not allowed' },
      { status: 405 }
    );
  }

  const handler = createEmailVerificationVerifyHandler(userService);
  return handler(request, config);
}
