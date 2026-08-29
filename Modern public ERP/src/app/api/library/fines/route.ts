import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';
import { apiSuccess, apiError } from '@/lib/api-response';
import { logAuditAction } from '@/lib/audit';
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const status = searchParams.get('status');

    let whereClause: any = { schoolId: user.schoolId as string };

    if (user.role === 'STUDENT') {
      const sp = await prisma.studentProfile.findUnique({ where: { userId: user.id } });
      if (sp) whereClause.studentId = sp.id;
    } else if (user.role === 'PARENT') {
      const pp = await prisma.parentProfile.findUnique({ where: { userId: user.id }, include: { students: true } });
      if (pp && pp.students.length > 0) {
        whereClause.studentId = { in: pp.students.map(s => s.id) };
      }
    } else if (studentId) {
      whereClause.studentId = studentId;
    }

    if (status) whereClause.status = status;

    const fines = await prisma.fine.findMany({
      where: whereClause,
      include: {
        student: { include: { user: { select: { name: true } }, className: true } },
        bookIssue: { include: { bookCopy: { include: { book: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return apiSuccess(fines);
  } catch (error: any) {
    console.error('Fetch fines error:', error);
    return apiError('Failed to fetch fines');
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    if (!['SUPER_ADMIN', 'PRINCIPAL', 'LIBRARIAN'].includes(user.role)) {
      return apiError('Forbidden', null, 403);
    }

    const { id, status } = await request.json();
    if (!id || !status) {
      return apiError('Missing required fields (id, status)');
    }

    if (!['PAID', 'WAIVED'].includes(status)) {
      return apiError('Invalid status. Must be PAID or WAIVED.');
    }

    const fine = await prisma.fine.findUnique({ where: { id } });
    if (!fine || fine.schoolId !== user.schoolId) {
      return apiError('Fine record not found');
    }

    const updatedFine = await prisma.fine.update({
      where: { id },
      data: { status }
    });

    await logAuditAction({
      action: 'FINE_UPDATED',
      details: `Fine ${id} marked as ${status}`,
      schoolId: user.schoolId as string
    });

    return apiSuccess(updatedFine, `Fine marked as ${status} successfully`);
  } catch (error: any) {
    console.error('Update fine error:', error);
    return apiError('Failed to update fine');
  }
}
