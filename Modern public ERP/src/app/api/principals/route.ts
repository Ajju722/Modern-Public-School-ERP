import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const paramSchoolId = searchParams.get('schoolId');
    const query = searchParams.get('q') || '';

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

    const principals = await prisma.user.findMany({
      where: {
        role: 'PRINCIPAL',
        AND: [
          targetSchoolId ? { schoolId: targetSchoolId } : {},
          query ? {
            OR: [
              { name: { contains: query } },
              { email: { contains: query } },
              { phone: { contains: query } },
            ]
          } : {},
        ]
      },
      include: {
        school: {
          select: { id: true, name: true, code: true, city: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ count: principals.length, principals });
  } catch (error: any) {
    console.error('Principals GET Error:', error);
    return NextResponse.json({ error: 'Failed to fetch principals' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, password, schoolId } = body;

    if (!name || !email || !schoolId) {
      return NextResponse.json({ error: 'Name, email, and schoolId are required' }, { status: 400 });
    }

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
      return NextResponse.json({ error: 'School ID context is required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password || 'principal123', 10);

    const user = await prisma.user.create({
      data: {
        schoolId: targetSchoolId,
        email: cleanEmail,
        name: name.trim(),
        password: hashedPassword,
        role: 'PRINCIPAL',
        phone: phone || '+91 98765 43210',
        status: 'ACTIVE',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0270c7&color=fff`
      },
      include: {
        school: {
          select: { id: true, name: true, code: true }
        }
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        action: 'CREATE_PRINCIPAL',
        details: `Created Principal ${user.name} for school ${user.school?.name || targetSchoolId}`,
        ipAddress: '127.0.0.1'
      }
    }).catch(() => {});

    return NextResponse.json({ message: 'Principal account created successfully', principal: user });
  } catch (error: any) {
    console.error('Create Principal Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create principal' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, name, phone, status, password, schoolId } = body;

    if (!id) return NextResponse.json({ error: 'Principal User ID required' }, { status: 400 });

    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;
    if (token) {
      const decoded = await verifyToken(token);
      if (decoded && decoded.role !== 'SUPER_ADMIN') {
        const checkUser = await prisma.user.findUnique({ where: { id } });
        if (!checkUser || checkUser.schoolId !== decoded.schoolId) {
          return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }
      }
    }

    let updateData: any = {};
    if (name) updateData.name = name.trim();
    if (phone !== undefined) updateData.phone = phone;
    if (status) updateData.status = status;
    if (schoolId) updateData.schoolId = schoolId;

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      include: {
        school: { select: { id: true, name: true, code: true } }
      }
    });

    return NextResponse.json({ message: 'Principal details updated successfully', principal: updated });
  } catch (error: any) {
    console.error('Update Principal Error:', error);
    return NextResponse.json({ error: 'Failed to update principal' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'Principal User ID required' }, { status: 400 });

    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;
    if (token) {
      const decoded = await verifyToken(token);
      if (decoded && decoded.role !== 'SUPER_ADMIN') {
        const checkUser = await prisma.user.findUnique({ where: { id } });
        if (!checkUser || checkUser.schoolId !== decoded.schoolId) {
          return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }
      }
    }

    await prisma.user.delete({ where: { id } });

    return NextResponse.json({ message: 'Principal account deleted successfully' });
  } catch (error: any) {
    console.error('Delete Principal Error:', error);
    return NextResponse.json({ error: 'Failed to delete principal' }, { status: 500 });
  }
}
