import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const classIdParam = searchParams.get('classId');
    const sectionParam = searchParams.get('section');

    // Find target class ID if passed by name or ID
    let targetClassId = classIdParam;
    if (classIdParam && classIdParam !== 'ALL') {
      const cls = await prisma.class.findFirst({
        where: {
          OR: [
            { id: classIdParam },
            { name: classIdParam },
          ]
        }
      });
      if (cls) targetClassId = cls.id;
    }

    // 1. Fetch all students matching Class & Section criteria
    const classStudents = await prisma.studentProfile.findMany({
      where: {
        AND: [
          targetClassId && targetClassId !== 'ALL' ? { classId: targetClassId } : {},
          sectionParam && sectionParam !== 'ALL' ? { section: sectionParam } : {},
        ]
      },
      include: {
        user: true,
        className: true,
      },
      orderBy: { rollNumber: 'asc' },
    });

    // 2. Fetch existing attendance records for date
    const existingAttendances = await prisma.attendance.findMany({
      where: {
        AND: [
          { date: date },
          targetClassId && targetClassId !== 'ALL' ? { student: { classId: targetClassId } } : {},
          sectionParam && sectionParam !== 'ALL' ? { student: { section: sectionParam } } : {},
        ]
      },
      include: {
        student: {
          include: { user: true, className: true }
        }
      }
    });

    const attendanceMap = new Map<string, any>();
    existingAttendances.forEach(a => attendanceMap.set(a.studentId, a));

    // Combine student list with attendance status (default PRESENT if unrecorded)
    const attendances = classStudents.map(student => {
      const record = attendanceMap.get(student.id);
      return {
        id: record?.id || `temp-${student.id}`,
        studentId: student.id,
        date: date,
        status: record?.status || 'PRESENT',
        remarks: record?.remarks || 'Register Active',
        student: student,
      };
    });

    return NextResponse.json({ count: attendances.length, attendances });
  } catch (error: any) {
    console.error('Attendance GET Error:', error);
    return NextResponse.json({ error: 'Failed to fetch attendance records' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { studentId, date, status, remarks, bulkUpdates } = body;

    const attendanceDate = date || new Date().toISOString().split('T')[0];

    // Handle Bulk Attendance Save (array of records)
    if (Array.isArray(bulkUpdates) && bulkUpdates.length > 0) {
      for (const item of bulkUpdates) {
        const existing = await prisma.attendance.findFirst({
          where: { studentId: item.studentId, date: attendanceDate }
        });

        if (existing) {
          await prisma.attendance.update({
            where: { id: existing.id },
            data: { status: item.status, remarks: item.remarks || 'Bulk Marked' }
          });
        } else {
          await prisma.attendance.create({
            data: {
              studentId: item.studentId,
              date: attendanceDate,
              status: item.status,
              remarks: item.remarks || 'Bulk Marked'
            }
          });
        }
      }

      return NextResponse.json({ message: `Successfully saved attendance for ${bulkUpdates.length} students.` });
    }

    // Handle Single Student Attendance Update
    if (!studentId || !status) {
      return NextResponse.json({ error: 'Student ID and status are required' }, { status: 400 });
    }

    const existing = await prisma.attendance.findFirst({
      where: { studentId, date: attendanceDate }
    });

    let record;
    if (existing) {
      record = await prisma.attendance.update({
        where: { id: existing.id },
        data: { status, remarks }
      });
    } else {
      record = await prisma.attendance.create({
        data: {
          studentId,
          date: attendanceDate,
          status,
          remarks: remarks || 'Marked via Register'
        }
      });
    }

    if (status === 'ABSENT') {
      await prisma.auditLog.create({
        data: {
          userName: 'Attendance Desk',
          action: 'STUDENT_ABSENT_MARKED',
          details: `Marked student ID ${studentId} ABSENT for date ${attendanceDate}`,
          ipAddress: '127.0.0.1'
        }
      }).catch(() => {});
    }

    return NextResponse.json({ message: 'Attendance recorded in database', record });
  } catch (error: any) {
    console.error('Attendance POST Error:', error);
    return NextResponse.json({ error: 'Failed to mark attendance' }, { status: 500 });
  }
}
