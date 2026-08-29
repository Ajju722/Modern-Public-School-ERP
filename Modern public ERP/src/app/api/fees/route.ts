import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const feeStructures = await prisma.feeStructure.findMany({
      include: {
        class: true,
        payments: {
          include: {
            student: {
              include: { user: true }
            }
          }
        }
      }
    });

    const recentPayments = await prisma.feePayment.findMany({
      take: 20,
      orderBy: { paymentDate: 'desc' },
      include: {
        student: { include: { user: true, className: true } },
        feeStructure: true,
      }
    });

    const students = await prisma.studentProfile.findMany({
      take: 50,
      include: { user: true, className: true },
    });

    return NextResponse.json({ feeStructures, recentPayments, students });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch fee data' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    let { studentId, feeStructureId, amountPaid, paymentMethod } = body;

    // Find student if not specified
    if (!studentId || studentId === 'main-student-id') {
      const student = await prisma.studentProfile.findFirst();
      if (!student) {
        return NextResponse.json({ error: 'No student profiles exist in the database. Please add or import a student first.' }, { status: 400 });
      }
      studentId = student.id;
    }

    // Find fee structure if not specified
    if (!feeStructureId) {
      let fs = await prisma.feeStructure.findFirst();
      if (!fs) {
        const cls = await prisma.class.findFirst();
        if (!cls) return NextResponse.json({ error: 'Cannot create fee without class context' }, { status: 400 });
        fs = await prisma.feeStructure.create({
          data: {
            schoolId: cls.schoolId,
            name: 'Term 1 Tuition Fee (2026-27)',
            classId: cls.id,
            amount: parseFloat(amountPaid || '24500'),
            type: 'TUITION',
            dueDate: '2026-08-15',
          }
        });
      }
      feeStructureId = fs.id;
    }

    const receiptNo = `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const payment = await prisma.feePayment.create({
      data: {
        studentId,
        feeStructureId,
        amountPaid: parseFloat(amountPaid || '24500'),
        paymentDate: new Date().toISOString().split('T')[0],
        paymentMethod: paymentMethod || 'ONLINE',
        status: 'PAID',
        receiptNo,
        transactionId: `TXN_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      },
      include: {
        student: { include: { user: true, className: true } },
        feeStructure: true,
      }
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        userName: 'Accountant Fee Desk',
        action: 'FEE_PAYMENT_COLLECTED',
        details: `Collected fee payment ${receiptNo} (${payment.amountPaid} INR)`,
        ipAddress: '127.0.0.1',
      }
    }).catch(() => {});

    return NextResponse.json({ message: 'Fee paid successfully', payment });
  } catch (error: any) {
    console.error('Fee POST Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to process fee payment' }, { status: 500 });
  }
}
