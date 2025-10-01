import { NextRequest, NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { prisma } from '@/lib/db';
import {
  signupSchema,
  createApiResponse,
  handleApiError,
  HTTP_STATUS,
} from '@/lib/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password } = signupSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        createApiResponse(undefined, 'User with this email already exists'),
        { status: HTTP_STATUS.BAD_REQUEST }
      );
    }

    // Hash password
    const hashedPassword = await hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      createApiResponse(user, undefined, 'User created successfully'),
      {
        status: HTTP_STATUS.CREATED,
      }
    );
  } catch (error) {
    const apiError = handleApiError(error);
    return NextResponse.json(apiError, { status: HTTP_STATUS.BAD_REQUEST });
  }
}
