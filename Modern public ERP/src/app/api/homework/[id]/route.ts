import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';
import { apiSuccess, apiError } from '@/lib/api-response';
import { logAuditAction } from '@/lib/audit';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    if (!['SUPER_ADMIN', 'PRINCIPAL', 'TEACHER'].includes(user.role)) {
      return apiError('Forbidden', null, 403);
    }

    const homework = await prisma.homework.findUnique({
      where: { id: params.id },
      include: { teacher: true }
    });

    if (!homework) return apiError('Homework not found', null, 404);

    if (homework.schoolId !== user.schoolId && user.role !== 'SUPER_ADMIN') {
      return apiError('Forbidden: Tenant Mismatch', null, 403);
    }

    if (user.role === 'TEACHER' && homework.teacher.userId !== user.id) {
      return apiError('Forbidden: You can only edit your own homework', null, 403);
    }

    const body = await request.json();
    
    // Do not allow updating schoolId
    delete body.schoolId;
    delete body.id;

    const updatedHomework = await prisma.homework.update({
      where: { id: params.id },
      data: body
    });

    await logAuditAction({
      action: 'HOMEWORK_UPDATED',
      details: `Updated homework: ${updatedHomework.title}`,
      schoolId: user.schoolId as string
    });

    return apiSuccess(updatedHomework, 'Homework updated successfully');
  } catch (error: any) {
    console.error('Update homework error:', error);
    return apiError('Failed to update homework');
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    if (!['SUPER_ADMIN', 'PRINCIPAL', 'TEACHER'].includes(user.role)) {
      return apiError('Forbidden', null, 403);
    }

    const homework = await prisma.homework.findUnique({
      where: { id: params.id },
      include: { teacher: true }
    });

    if (!homework) return apiError('Homework not found', null, 404);

    if (homework.schoolId !== user.schoolId && user.role !== 'SUPER_ADMIN') {
      return apiError('Forbidden: Tenant Mismatch', null, 403);
    }

    if (user.role === 'TEACHER' && homework.teacher.userId !== user.id) {
      return apiError('Forbidden: You can only delete your own homework', null, 403);
    }

    await prisma.homework.delete({
      where: { id: params.id }
    });

    await logAuditAction({
      action: 'HOMEWORK_DELETED',
      details: `Deleted homework: ${homework.title}`,
      schoolId: user.schoolId as string
    });

    return apiSuccess(null, 'Homework deleted successfully');
  } catch (error: any) {
    console.error('Delete homework error:', error);
    return apiError('Failed to delete homework');
  }
}
