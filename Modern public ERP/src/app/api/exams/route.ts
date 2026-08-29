import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const classId = searchParams.get('classId');
    const studentId = searchParams.get('studentId');

    const examResults = await prisma.examResult.findMany({
      where: {
        AND: [
          studentId ? { studentId } : {},
          classId ? { exam: { classId } } : {}
        ]
      },
      include: {
        exam: {
          include: { class: true, subject: true }
        },
        student: {
          include: { user: true, className: true }
        }
      },
      orderBy: { marksObtained: 'desc' }
    });

    const examsList = await prisma.exam.findMany({
      include: { class: true, subject: true }
    });

    return NextResponse.json({ examResults, examsList });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch exam records' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { examId, studentId, marksObtained, grade, remarks } = body;

    const result = await prisma.examResult.create({
      data: {
        examId,
        studentId,
        marksObtained: parseFloat(marksObtained),
        grade: grade || (marksObtained >= 45 ? 'A1' : marksObtained >= 40 ? 'A2' : 'B1'),
        remarks: remarks || 'Good Academic Trajectory'
      },
      include: {
        exam: { include: { subject: true } },
        student: { include: { user: true } }
      }
    });

    return NextResponse.json({ message: 'Exam result saved successfully', result });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save exam result' }, { status: 500 });
  }
}
