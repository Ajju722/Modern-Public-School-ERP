import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    // Development Environment Security Guard
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { error: 'Forbidden. Reset Database utility is strictly disabled in production.' },
        { status: 403 }
      );
    }

    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;
    if (token) {
      const decoded = await verifyToken(token);
      if (!decoded || decoded.role !== 'SUPER_ADMIN') {
        return NextResponse.json(
          { error: 'Unauthorized. ONLY Super Admin can reset school data.' },
          { status: 403 }
        );
      }
    }

    const body = await req.json().catch(() => ({}));
    if (body.confirmText !== 'RESET DATABASE') {
      return NextResponse.json(
        { error: 'Invalid confirmation text. You must type "RESET DATABASE" to confirm.' },
        { status: 400 }
      );
    }

    // Delete transactional records while preserving Master Data & Core Super Admin Users
    await prisma.attendance.deleteMany({});
    await prisma.feePayment.deleteMany({});
    await prisma.examResult.deleteMany({});
    await prisma.homeworkSubmission.deleteMany({});
    await prisma.bookIssue.deleteMany({});
    await prisma.visitorLog.deleteMany({});
    await prisma.admissionEnquiry.deleteMany({});
    await prisma.auditLog.deleteMany({});

    // Create audit log for reset action
    await prisma.auditLog.create({
      data: {
        userName: 'Super Admin System Reset',
        action: 'RESET_DATABASE_TRANSACTIONS',
        details: 'Transactional student records cleared safely in development environment.',
        ipAddress: '127.0.0.1',
      }
    }).catch(() => {});

    return NextResponse.json({
      message: 'Transactional database records reset successfully. School baseline structure is active.',
    });
  } catch (error: any) {
    console.error('Reset DB Error:', error);
    return NextResponse.json({ error: 'Failed to reset database' }, { status: 500 });
  }
}
