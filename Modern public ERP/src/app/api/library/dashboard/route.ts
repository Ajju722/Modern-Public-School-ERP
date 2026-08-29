export const dynamic = 'force-dynamic';
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';
import { apiSuccess, apiError } from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    const schoolId = user.schoolId as string;

    const [totalBooks, issuedBooks, overdueBooks, unpaidFinesAgg] = await Promise.all([
      prisma.book.aggregate({
        _sum: { totalCopies: true },
        where: { schoolId, status: 'ACTIVE' }
      }),
      prisma.bookIssue.count({
        where: { schoolId, status: 'ISSUED' }
      }),
      prisma.bookIssue.count({
        where: { schoolId, status: 'OVERDUE' }
      }),
      prisma.fine.aggregate({
        _sum: { amount: true },
        where: { schoolId, status: 'UNPAID' }
      })
    ]);

    return apiSuccess({
      totalBooks: totalBooks._sum.totalCopies || 0,
      issuedBooks,
      overdueBooks,
      unpaidFines: unpaidFinesAgg._sum.amount || 0
    });
  } catch (error: any) {
    console.error('Fetch library dashboard error:', error);
    return apiError('Failed to fetch library dashboard data');
  }
}
