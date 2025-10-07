import { NextRequest, NextResponse } from 'next/server';

export function setCorsHeaders(response: NextResponse, request: NextRequest) {
  const origin = request.headers.get('origin');

  // Allow localhost subdomains in development
  const allowedOrigins = [
    'http://localhost:3000',
    'https://localhost:3000',
    /^http:\/\/.*\.localhost:3000$/,
    /^https:\/\/.*\.localhost:3000$/,
  ];

  // Check if origin is allowed
  const isAllowed = allowedOrigins.some((allowedOrigin) => {
    if (typeof allowedOrigin === 'string') {
      return allowedOrigin === origin;
    } else {
      return allowedOrigin.test(origin || '');
    }
  });

  if (isAllowed && origin) {
    response.headers.set('Access-Control-Allow-Origin', origin);
  } else if (
    origin &&
    (origin.includes('localhost') || origin.includes('127.0.0.1'))
  ) {
    // For development, allow all localhost origins
    response.headers.set('Access-Control-Allow-Origin', origin);
  } else if (!origin) {
    // Same-origin request (no origin header), set to the request host
    const host = request.headers.get('host');
    if (host && (host.includes('localhost') || host.includes('127.0.0.1'))) {
      const protocol = request.headers.get('x-forwarded-proto') || 'http';
      const sameOrigin = `${protocol}://${host}`;
      response.headers.set('Access-Control-Allow-Origin', sameOrigin);
    }
  }

  response.headers.set('Access-Control-Allow-Credentials', 'true');
  response.headers.set(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, DELETE, OPTIONS'
  );
  response.headers.set(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, x-subdomain'
  );

  return response;
}

export function handleCors(request: NextRequest) {
  if (request.method === 'OPTIONS') {
    const response = new NextResponse(null, { status: 200 });
    return setCorsHeaders(response, request);
  }
  return null;
}
