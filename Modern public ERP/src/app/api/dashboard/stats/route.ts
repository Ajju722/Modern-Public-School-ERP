import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value || req.headers.get('Authorization')?.split(' ')[1];
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const decoded = await verifyToken(token);
    if (!decoded) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const role = decoded.role;
    const userId = decoded.id;
    let schoolFilter: string | undefined = undefined;

    if (role === 'SUPER_ADMIN') {
      const targetSchoolId = searchParams.get('schoolId');
      if (targetSchoolId) schoolFilter = targetSchoolId;
    } else {
      schoolFilter = decoded.schoolId;
    }

    // Query DB counts dynamically with strict tenant isolation
    const studentWhere = schoolFilter ? { className: { schoolId: schoolFilter } } : {};
    const teacherWhere = schoolFilter ? { user: { schoolId: schoolFilter } } : {};
    const transportWhere = schoolFilter ? { schoolId: schoolFilter } : {};
    const noticeWhere = schoolFilter ? { schoolId: schoolFilter } : {};
    const feeStructureWhere = schoolFilter ? { schoolId: schoolFilter } : {};

    const totalStudents = await prisma.studentProfile.count({ where: studentWhere });
    const totalTeachers = await prisma.teacherProfile.count({ where: teacherWhere });
    
    // Fee payments aggregate from DB
    const feePayments = await prisma.feePayment.aggregate({
      where: schoolFilter ? { feeStructure: { schoolId: schoolFilter } } : {},
      _sum: { amountPaid: true },
    });
    const feeCollectedThisMonth = feePayments._sum.amountPaid || 0;

    // Today's attendance calculation from DB
    const todayStr = new Date().toISOString().split('T')[0];
    const totalAttendanceRecords = await prisma.attendance.count({
      where: {
        date: todayStr,
        ...(schoolFilter ? { student: { className: { schoolId: schoolFilter } } } : {})
      }
    });
    const presentRecords = await prisma.attendance.count({
      where: {
        date: todayStr,
        status: 'PRESENT',
        ...(schoolFilter ? { student: { className: { schoolId: schoolFilter } } } : {})
      }
    });
    const attendanceTodayPercent = totalAttendanceRecords > 0 
      ? Math.round((presentRecords / totalAttendanceRecords) * 100) 
      : 0;

    // Transport bus route count from DB
    const activeBusRoutes = await prisma.transportRoute.count({ where: transportWhere });

    // Visitor logs count today
    const visitorsCountToday = await prisma.visitorLog.count({
      where: schoolFilter ? { schoolId: schoolFilter } : {}
    });

    // Recent Notices from DB
    const recentNotices = await prisma.notice.findMany({
      where: noticeWhere,
      take: 5,
      orderBy: { date: 'desc' },
    });

    // Student specific profile if Parent or Student role
    let userStudentProfile = null;
    if (userId) {
      userStudentProfile = await prisma.studentProfile.findFirst({
        where: {
          OR: [
            { userId: userId },
            { guardianEmail: userId }
          ]
        },
        include: {
          className: true,
          feePayments: { include: { feeStructure: true } },
          attendances: true,
          examResults: { include: { exam: { include: { subject: true } } } },
          submissions: { include: { homework: { include: { subject: true } } } },
          transportRoute: true,
          hostelRoom: true,
          bookIssues: { include: { bookCopy: { include: { book: true } } } }
        }
      });
    }

    return NextResponse.json({
      role,
      schoolId: schoolFilter || 'ALL_PLATFORM',
      stats: {
        totalStudents,
        totalTeachers,
        feeCollectedThisMonth,
        attendanceTodayPercent,
        activeBusRoutes,
        visitorsCountToday,
      },
      recentNotices,
      userStudentProfile,
    });
  } catch (error: any) {
    console.error('Dashboard Stats Error:', error);
    return NextResponse.json({ error: 'Failed to compute dashboard metrics' }, { status: 500 });
  }
}
