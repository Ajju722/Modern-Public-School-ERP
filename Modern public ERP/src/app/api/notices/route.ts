import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;
    let schoolId: string | undefined;
    if (token) {
      const decoded = await verifyToken(token);
      if (decoded?.role !== 'SUPER_ADMIN') {
        schoolId = decoded?.schoolId;
      } else {
        schoolId = decoded?.schoolId; // GET notices, super admin should probably see all or pass query param, but keeping it secure
      }
    }

    const notices = await prisma.notice.findMany({
      where: schoolId ? { schoolId } : {},
      orderBy: { date: 'desc' }
    });
    return NextResponse.json({ notices });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch notices' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, content, targetRole, priority, authorName, schoolId: bodySchoolId } = body;

    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;
    let schoolId = bodySchoolId;
    if (token) {
      const decoded = await verifyToken(token);
      if (decoded && decoded.role !== 'SUPER_ADMIN') {
        schoolId = decoded.schoolId;
      }
    }

    if (!schoolId) {
      return NextResponse.json({ error: 'School context missing' }, { status: 400 });
    }

    const notice = await prisma.notice.create({
      data: {
        schoolId,
        title,
        content,
        targetRole: targetRole || 'ALL',
        priority: priority || 'NORMAL',
        authorName: authorName || 'Principal Office',
        date: new Date().toISOString().split('T')[0]
      }
    });

    return NextResponse.json({ message: 'Notice published successfully', notice });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to publish notice' }, { status: 500 });
  }
}
