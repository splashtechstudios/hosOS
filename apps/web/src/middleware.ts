import { NextRequest, NextResponse } from 'next/server';

const STATIC_ALLOWED_ORIGINS = new Set([
  'https://osiekaresort.com.ng',
  'https://www.osiekaresort.com.ng',
  'https://hosos.onrender.com',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
]);

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  if (STATIC_ALLOWED_ORIGINS.has(origin)) return true;

  const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '');
  if (configuredAppUrl && origin === configuredAppUrl) return true;

  // Allow Vercel preview deployments
  if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) return true;

  return false;
}

const CORS_ALLOW_METHODS = 'GET,POST,PUT,PATCH,DELETE,OPTIONS';
const CORS_ALLOW_HEADERS =
  'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization';

export function middleware(req: NextRequest) {
  const origin = req.headers.get('origin');
  const allowedOrigin = isAllowedOrigin(origin) ? origin! : 'https://osiekaresort.com.ng';

  // Handle CORS preflight OPTIONS requests immediately
  if (req.method === 'OPTIONS') {
    const preflight = new NextResponse(null, { status: 204 });
    preflight.headers.set('Access-Control-Allow-Origin', allowedOrigin);
    preflight.headers.set('Access-Control-Allow-Credentials', 'true');
    preflight.headers.set('Access-Control-Allow-Methods', CORS_ALLOW_METHODS);
    preflight.headers.set('Access-Control-Allow-Headers', CORS_ALLOW_HEADERS);
    preflight.headers.set('Access-Control-Max-Age', '86400');
    preflight.headers.set('Vary', 'Origin');
    return preflight;
  }

  const response = NextResponse.next();
  if (origin && isAllowedOrigin(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Credentials', 'true');
    response.headers.set('Access-Control-Allow-Methods', CORS_ALLOW_METHODS);
    response.headers.set('Access-Control-Allow-Headers', CORS_ALLOW_HEADERS);
    response.headers.set('Vary', 'Origin');
  }
  return response;
}

export const config = {
  matcher: '/api/:path*',
};
