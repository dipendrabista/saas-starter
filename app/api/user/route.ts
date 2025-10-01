import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { createApiResponse, handleApiError, HTTP_STATUS } from '@/lib/api';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || !(session.user as any).id) {
      return NextResponse.json(createApiResponse(undefined, 'Unauthorized'), {
        status: HTTP_STATUS.UNAUTHORIZED,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: (session.user as any).id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(createApiResponse(undefined, 'User not found'), {
        status: HTTP_STATUS.NOT_FOUND,
      });
    }

    return NextResponse.json(createApiResponse(user));
  } catch (error) {
    const apiError = handleApiError(error);
    return NextResponse.json(apiError, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || !(session.user as any).id) {
      return NextResponse.json(createApiResponse(undefined, 'Unauthorized'), {
        status: HTTP_STATUS.UNAUTHORIZED,
      });
    }

    const body = await request.json();
    const { name, email } = body;

    const user = await prisma.user.update({
      where: { id: (session.user as any).id },
      data: {
        ...(name && { name }),
        ...(email && { email }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      createApiResponse(user, undefined, 'User updated successfully')
    );
  } catch (error) {
    const apiError = handleApiError(error);
    return NextResponse.json(apiError, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    });
  }
}
