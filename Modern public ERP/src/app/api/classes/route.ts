import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const paramSchoolId = searchParams.get('schoolId');

    const cookieStore = cookies();
    const cookieSchoolId = cookieStore.get('edusphere_school_id')?.value;
    const token = cookieStore.get('edusphere_token')?.value;

    let targetSchoolId: string | null = null;

    if (token) {
      const decoded = await verifyToken(token);
      if (decoded && decoded.role !== 'SUPER_ADMIN') {
        targetSchoolId = decoded.schoolId || null;
      } else if (decoded && decoded.role === 'SUPER_ADMIN') {
        targetSchoolId = paramSchoolId && paramSchoolId !== 'null' && paramSchoolId !== 'undefined' && paramSchoolId !== 'ALL' ? paramSchoolId : (cookieSchoolId && cookieSchoolId !== 'null' && cookieSchoolId !== 'undefined' && cookieSchoolId !== 'ALL' ? cookieSchoolId : decoded.schoolId) || null;
      }
    }

    if (!targetSchoolId) {
      return NextResponse.json({ error: 'School context is missing' }, { status: 400 });
    }

    const classes = await prisma.class.findMany({
      where: { schoolId: targetSchoolId },
      include: {
        students: {
          select: {
            id: true,
            gender: true,
            section: true,
          }
        }
      },
      orderBy: [
        { grade: 'asc' },
        { name: 'asc' }
      ]
    });

    const formattedClasses = classes.map(c => {
      const totalStudents = c.students.length;
      const boysCount = c.students.filter(s => s.gender?.toLowerCase() === 'male').length;
      const girlsCount = c.students.filter(s => s.gender?.toLowerCase() === 'female').length;
      const uniqueSections = Array.from(new Set(c.students.map(s => s.section || 'A'))).sort();

      return {
        id: c.id,
        name: c.name,
        grade: c.grade,
        schoolId: c.schoolId,
        totalStudents,
        boysCount,
        girlsCount,
        sections: uniqueSections.length > 0 ? uniqueSections : ['A', 'B', 'C', 'D'],
      };
    });

    return NextResponse.json({ count: formattedClasses.length, classes: formattedClasses, schoolId: targetSchoolId });
  } catch (error: any) {
    console.error('Classes GET Error:', error);
    return NextResponse.json({ error: 'Failed to fetch classes' }, { status: 500 });
  }
}
