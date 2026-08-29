import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';
import { apiSuccess, apiError } from '@/lib/api-response';
import { logAuditAction } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    const categories = await prisma.bookCategory.findMany({
      where: { schoolId: user.schoolId as string },
      orderBy: { name: 'asc' }
    });

    return apiSuccess(categories);
  } catch (error: any) {
    console.error('Fetch categories error:', error);
    return apiError('Failed to fetch book categories');
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    if (!['SUPER_ADMIN', 'PRINCIPAL', 'LIBRARIAN'].includes(user.role)) {
      return apiError('Forbidden', null, 403);
    }

    const { name, description } = await request.json();
    if (!name) return apiError('Name is required');

    const category = await prisma.bookCategory.create({
      data: {
        schoolId: user.schoolId as string,
        name,
        description
      }
    });

    await logAuditAction({
      action: 'BOOK_CATEGORY_CREATED',
      details: `Created category: ${name}`,
      schoolId: user.schoolId as string
    });

    return apiSuccess(category, 'Category created successfully');
  } catch (error: any) {
    console.error('Create category error:', error);
    return apiError('Failed to create category');
  }
}
