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
    const classId = searchParams.get('classId');
    const subjectId = searchParams.get('subjectId');
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');

    let whereClause: any = {};
    if (user.schoolId) {
      whereClause.schoolId = user.schoolId;
    }

    // Role Based Filtering
    if (user.role === 'TEACHER') {
      // Teacher sees homework they created, or homework assigned to their classes?
      // For now, let's just let them see homework they created.
      const teacherProfile = await prisma.teacherProfile.findUnique({ where: { userId: user.id } });
      if (teacherProfile) {
        whereClause.teacherId = teacherProfile.id;
      }
    } else if (user.role === 'STUDENT') {
      const studentProfile = await prisma.studentProfile.findUnique({ where: { userId: user.id } });
      if (studentProfile) {
        whereClause.classId = studentProfile.classId;
        whereClause.status = 'PUBLISHED';
      }
    } else if (user.role === 'PARENT') {
      // Get all children of this parent
      const parentProfile = await prisma.parentProfile.findUnique({
        where: { userId: user.id },
        include: { students: true }
      });
      if (parentProfile && parentProfile.students.length > 0) {
        whereClause.classId = { in: parentProfile.students.map(s => s.classId) };
        whereClause.status = 'PUBLISHED';
      }
    }

    if (search) {
      whereClause.OR = [
        { title: { contains: search } },
        { description: { contains: search } }
      ];
    }
    if (classId) whereClause.classId = classId;
    if (subjectId) whereClause.subjectId = subjectId;
    if (status && user.role !== 'STUDENT' && user.role !== 'PARENT') {
      whereClause.status = status;
    }
    if (priority) whereClause.priority = priority;

    const homeworks = await prisma.homework.findMany({
      where: whereClause,
      include: {
        class: { select: { name: true, section: true } },
        subject: { select: { name: true } },
        teacher: { include: { user: { select: { name: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return apiSuccess(homeworks);
  } catch (error: any) {
    console.error('Fetch homework error:', error);
    return apiError('Failed to fetch homework');
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return apiError('Unauthorized', null, 401);

    if (!['SUPER_ADMIN', 'PRINCIPAL', 'TEACHER'].includes(user.role)) {
      return apiError('Forbidden. Only teachers and admins can create homework.', null, 403);
    }

    const body = await request.json();
    const { title, description, classId, subjectId, publishDate, dueDate, priority, status, attachment } = body;

    if (!title || !description || !classId || !subjectId || !publishDate || !dueDate) {
      return apiError('Missing required fields');
    }

    let teacherId = body.teacherId;
    if (user.role === 'TEACHER') {
      const teacherProfile = await prisma.teacherProfile.findUnique({ where: { userId: user.id } });
      if (!teacherProfile) return apiError('Teacher profile not found');
      teacherId = teacherProfile.id;
    }

    if (!teacherId) {
      return apiError('Teacher ID is required');
    }

    const newHomework = await prisma.homework.create({
      data: {
        schoolId: user.schoolId as string, // Strict Tenant Enforcement
        title,
        description,
        classId,
        subjectId,
        teacherId,
        publishDate,
        dueDate,
        priority: priority || 'NORMAL',
        status: status || 'DRAFT',
        attachment
      }
    });

    await logAuditAction({
      action: 'HOMEWORK_CREATED',
      details: `Created homework: ${title}`,
      schoolId: user.schoolId as string
    });

    return apiSuccess(newHomework, 'Homework created successfully');
  } catch (error: any) {
    console.error('Create homework error:', error);
    return apiError('Failed to create homework');
  }
}
