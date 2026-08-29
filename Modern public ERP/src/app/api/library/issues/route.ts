import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';
import { apiSuccess, apiError } from '@/lib/api-response';
import { logAuditAction } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const status = searchParams.get('status'); // ISSUED, RETURNED, OVERDUE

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

    const issues = await prisma.bookIssue.findMany({
      where: whereClause,
      include: {
        bookCopy: { include: { book: true } },
        student: { include: { user: { select: { name: true } }, className: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return apiSuccess(issues);
  } catch (error: any) {
    console.error('Fetch issues error:', error);
    return apiError('Failed to fetch book issues');
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    if (!['SUPER_ADMIN', 'PRINCIPAL', 'LIBRARIAN'].includes(user.role)) {
      return apiError('Forbidden', null, 403);
    }

    const { barcode, studentId, dueDate } = await request.json();
    if (!barcode || !studentId || !dueDate) {
      return apiError('Missing required fields (barcode, studentId, dueDate)');
    }

    // Check if book copy exists and is available
    const copy = await prisma.bookCopy.findUnique({
      where: { barcode },
      include: { book: true }
    });

    if (!copy || copy.schoolId !== user.schoolId) {
      return apiError('Book copy not found');
    }

    if (copy.status !== 'AVAILABLE') {
      return apiError(`Book copy is not available. Status: ${copy.status}`);
    }

    // Check duplicate issue
    const existingIssue = await prisma.bookIssue.findFirst({
      where: {
        studentId,
        bookCopy: { bookId: copy.bookId },
        status: 'ISSUED'
      }
    });

    if (existingIssue) {
      return apiError('Student already has a copy of this book issued');
    }

    // Transaction to issue book
    const issue = await prisma.$transaction(async (tx) => {
      // 1. Create issue record
      const newIssue = await tx.bookIssue.create({
        data: {
          schoolId: user.schoolId as string,
          bookCopyId: copy.id,
          studentId,
          issueDate: new Date().toISOString().split('T')[0],
          dueDate,
          status: 'ISSUED'
        }
      });

      // 2. Update copy status
      await tx.bookCopy.update({
        where: { id: copy.id },
        data: { status: 'ISSUED' }
      });

      // 3. Update book available copies
      await tx.book.update({
        where: { id: copy.bookId },
        data: { availableCopies: { decrement: 1 } }
      });

      return newIssue;
    });

    await logAuditAction({
      action: 'BOOK_ISSUED',
      details: `Issued book ${copy.book.title} (Barcode: ${barcode})`,
      schoolId: user.schoolId as string
    });

    return apiSuccess(issue, 'Book issued successfully');
  } catch (error: any) {
    console.error('Issue book error:', error);
    return apiError('Failed to issue book');
  }
}
