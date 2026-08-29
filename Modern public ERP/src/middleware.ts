import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth';

// Route protection matrix
const PROTECTED_ERP_ROUTES = [
  '/dashboard',
  '/students',
  '/fees',
  '/attendance',
  '/exams',
  '/timetable',
  '/homework',
  '/transport',
  '/hostel',
  '/library',
  '/visitors',
  '/ai-insights',
  '/notices',
  '/hr',
  '/settings',
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Check if target is a protected ERP route or API route
  const isProtectedPage = PROTECTED_ERP_ROUTES.some(route => pathname.startsWith(route));
  const isProtectedApi = pathname.startsWith('/api/') && !pathname.startsWith('/api/auth/login') && !pathname.startsWith('/api/ai') && !pathname.startsWith('/api/system/') && !pathname.startsWith('/api/health');

  if (!isProtectedPage && !isProtectedApi) {
    return NextResponse.next();
  }

  // Extract JWT token from cookie or Authorization header
  const cookieToken = req.cookies.get('edusphere_token')?.value;
  const authHeader = req.headers.get('Authorization');
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  const token = cookieToken || bearerToken;

  if (!token) {
    if (isProtectedApi) {
      return NextResponse.json({ error: 'Authentication required. Please login.' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // Cryptographically verify token
  const decoded = await verifyToken(token);
  if (!decoded) {
    if (isProtectedApi) {
      return NextResponse.json({ error: 'Invalid or expired authentication token.' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // Enforce SUPER_ADMIN user creation restriction on user modification APIs
  if (isProtectedApi && (req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE')) {
    if (pathname.startsWith('/api/users') || pathname.startsWith('/api/students')) {
      if (decoded.role !== 'SUPER_ADMIN' && decoded.role !== 'PRINCIPAL') {
        return NextResponse.json({ error: 'Forbidden. Only Super Admin can create or modify user accounts.' }, { status: 403 });
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/students/:path*',
    '/fees/:path*',
    '/attendance/:path*',
    '/exams/:path*',
    '/timetable/:path*',
    '/homework/:path*',
    '/transport/:path*',
    '/hostel/:path*',
    '/library/:path*',
    '/visitors/:path*',
    '/ai-insights/:path*',
    '/notices/:path*',
    '/hr/:path*',
    '/settings/:path*',
    '/import-export/:path*',
    '/onboarding/:path*',
    '/api/:path*',
  ],
};
