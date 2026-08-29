import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';
import { apiSuccess, apiError } from '@/lib/api-response';
import { logAuditAction } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    if (!['SUPER_ADMIN', 'PRINCIPAL', 'LIBRARIAN'].includes(user.role)) {
      return apiError('Forbidden', null, 403);
    }

    const { issueId, condition, remarks, fineAmount } = await request.json();
    if (!issueId) {
      return apiError('Missing required field (issueId)');
    }

    const issue = await prisma.bookIssue.findUnique({
      where: { id: issueId },
      include: { bookCopy: { include: { book: true } } }
    });

    if (!issue || issue.schoolId !== user.schoolId) {
      return apiError('Book issue record not found');
    }

    if (issue.status !== 'ISSUED' && issue.status !== 'OVERDUE') {
      return apiError(`Book is already returned or lost. Current status: ${issue.status}`);
    }

    const parsedFine = parseFloat(fineAmount) || 0;
    const finalCondition = condition || 'GOOD';

    await prisma.$transaction(async (tx) => {
      // 1. Create return record
      await tx.bookReturn.create({
        data: {
          schoolId: user.schoolId as string,
          bookIssueId: issue.id,
          returnDate: new Date().toISOString().split('T')[0],
          condition: finalCondition,
          remarks
        }
      });

      // 2. Update issue status
      await tx.bookIssue.update({
        where: { id: issue.id },
        data: { status: 'RETURNED' }
      });

      // 3. Update copy status based on condition
      const copyStatus = finalCondition === 'LOST' ? 'LOST' : finalCondition === 'DAMAGED' ? 'DAMAGED' : 'AVAILABLE';
      await tx.bookCopy.update({
        where: { id: issue.bookCopyId },
        data: { status: copyStatus }
      });

      // 4. Update book available copies if returned in good/damaged condition (not lost)
      if (copyStatus === 'AVAILABLE' || copyStatus === 'DAMAGED') {
        await tx.book.update({
          where: { id: issue.bookCopy.bookId },
          data: { availableCopies: { increment: 1 } }
        });
      }

      // 5. Create fine if applicable
      if (parsedFine > 0) {
        await tx.fine.create({
          data: {
            schoolId: user.schoolId as string,
            bookIssueId: issue.id,
            studentId: issue.studentId,
            amount: parsedFine,
            status: 'UNPAID'
          }
        });
      }
    });

    await logAuditAction({
      action: 'BOOK_RETURNED',
      details: `Returned book ${issue.bookCopy.book.title} (Barcode: ${issue.bookCopy.barcode})`,
      schoolId: user.schoolId as string
    });

    return apiSuccess(null, 'Book returned successfully');
  } catch (error: any) {
    console.error('Return book error:', error);
    return apiError('Failed to return book');
  }
}
