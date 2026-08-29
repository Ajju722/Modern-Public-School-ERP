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
    const search = searchParams.get('search');
    const categoryId = searchParams.get('categoryId');

    let whereClause: any = { schoolId: user.schoolId as string, status: 'ACTIVE' };

    if (search) {
      whereClause.OR = [
        { title: { contains: search } },
        { isbn: { contains: search } },
        { author: { contains: search } }
      ];
    }
    if (categoryId) whereClause.categoryId = categoryId;

    const books = await prisma.book.findMany({
      where: whereClause,
      include: { category: true },
      orderBy: { title: 'asc' }
    });

    return apiSuccess(books);
  } catch (error: any) {
    console.error('Fetch books error:', error);
    return apiError('Failed to fetch books');
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    if (!['SUPER_ADMIN', 'PRINCIPAL', 'LIBRARIAN'].includes(user.role)) {
      return apiError('Forbidden', null, 403);
    }

    const body = await request.json();
    const { categoryId, title, isbn, author, publisher, edition, language, rackNumber, shelfNumber, totalCopies } = body;

    if (!categoryId || !title || !isbn || !author) {
      return apiError('Missing required fields');
    }

    const category = await prisma.bookCategory.findUnique({ where: { id: categoryId } });
    if (!category || category.schoolId !== user.schoolId) {
      return apiError('Category not found');
    }

    const existingBook = await prisma.book.findUnique({ where: { isbn } });
    if (existingBook && existingBook.schoolId === user.schoolId) {
      return apiError('Book with this ISBN already exists in this school');
    }

    const copiesCount = parseInt(totalCopies) || 0;

    const book = await prisma.book.create({
      data: {
        schoolId: user.schoolId as string,
        categoryId,
        title,
        isbn,
        author,
        publisher,
        edition,
        language,
        rackNumber,
        shelfNumber,
        totalCopies: copiesCount,
        availableCopies: copiesCount,
        copies: {
          create: Array.from({ length: copiesCount }).map((_, i) => ({
            schoolId: user.schoolId as string,
            barcode: `${isbn}-${i + 1}-${Date.now().toString().slice(-4)}`,
            status: 'AVAILABLE'
          }))
        }
      },
      include: { copies: true }
    });

    await logAuditAction({
      action: 'BOOK_CREATED',
      details: `Added book: ${title} (${copiesCount} copies)`,
      schoolId: user.schoolId as string
    });

    return apiSuccess(book, 'Book added successfully');
  } catch (error: any) {
    console.error('Create book error:', error);
    return apiError('Failed to create book');
  }
}
