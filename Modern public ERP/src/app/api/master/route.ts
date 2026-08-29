import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const sessions = await prisma.academicSession.findMany({ orderBy: { year: 'desc' } });
    const houses = await prisma.schoolHouse.findMany();
    const feeCategories = await prisma.feeCategory.findMany();
    const gradeScales = await prisma.gradeScale.findMany({ orderBy: { minMarks: 'desc' } });
    const departments = await prisma.department.findMany();
    const busStops = await prisma.busStop.findMany({ include: { transportRoute: true } });

    return NextResponse.json({
      sessions,
      houses,
      feeCategories,
      gradeScales,
      departments,
      busStops,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch master data' }, { status: 500 });
  }
}
