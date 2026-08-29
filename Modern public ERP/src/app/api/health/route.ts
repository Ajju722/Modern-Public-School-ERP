import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;

    const schoolCount = await prisma.school.count();
    const userCount = await prisma.user.count();

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'production',
      database: {
        connected: true,
        schoolCount,
        userCount,
      },
      uptime: process.uptime(),
    });
  } catch (error: any) {
    console.error('Health Check Error:', error);
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error.message || 'Database connection error',
      },
      { status: 500 }
    );
  }
}
