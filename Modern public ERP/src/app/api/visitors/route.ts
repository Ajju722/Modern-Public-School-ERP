import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;

    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const decoded = await verifyToken(token);
    if (!decoded || !decoded.schoolId) {
      return NextResponse.json({ error: 'School context missing' }, { status: 400 });
    }

    const visitors = await prisma.visitorLog.findMany({
      where: { schoolId: decoded.schoolId },
      orderBy: { gatePassNo: 'desc' }
    });
    return NextResponse.json({ visitors });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch visitor logs' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { visitorName, phone, purpose, personToMeet, inTime, schoolId } = body;

    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;

    let targetSchoolId = schoolId;
    if (token) {
      const decoded = await verifyToken(token);
      if (decoded && decoded.role !== 'SUPER_ADMIN') {
        targetSchoolId = decoded.schoolId;
      }
    }

    if (!targetSchoolId) {
      return NextResponse.json({ error: 'School context missing' }, { status: 400 });
    }

    const gatePassNo = `GATE-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const visitor = await prisma.visitorLog.create({
      data: {
        schoolId: targetSchoolId,
        visitorName,
        phone,
        purpose,
        personToMeet,
        inTime: inTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        gatePassNo,
        status: 'INSIDE'
      }
    });

    return NextResponse.json({ message: 'Gate pass generated', visitor });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to log visitor entry' }, { status: 500 });
  }
}
