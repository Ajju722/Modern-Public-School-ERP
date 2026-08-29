import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';

    const schools = await prisma.school.findMany({
      where: query ? {
        OR: [
          { name: { contains: query } },
          { code: { contains: query } },
          { address: { contains: query } },
          { city: { contains: query } },
        ]
      } : {},
      include: {
        _count: {
          select: {
            classes: true,
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Compute exact isolated counts per school
    const formattedSchools = await Promise.all(schools.map(async (school) => {
      // Find assigned Principal for this school
      const principalUser = await prisma.user.findFirst({
        where: {
          schoolId: school.id,
          role: 'PRINCIPAL',
        }
      }) || await prisma.user.findFirst({
        where: {
          role: 'PRINCIPAL',
          email: { contains: school.code.toLowerCase() }
        }
      });

      // Strict tenant-isolated counts
      const totalStudents = await prisma.studentProfile.count({
        where: { className: { schoolId: school.id } }
      });

      const totalTeachers = await prisma.teacherProfile.count({
        where: { user: { schoolId: school.id } }
      });

      const totalClasses = school._count.classes;

      return {
        id: school.id,
        name: school.name,
        code: school.code,
        logo: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=150&auto=format&fit=crop&q=80',
        address: school.address || 'Main Campus',
        city: school.city || 'New Delhi',
        state: school.state || 'Delhi',
        phone: school.phone || '+91 11 2700 0000',
        email: school.email || `info@${school.code.toLowerCase()}.edu.in`,
        status: school.status || 'ACTIVE',
        principal: {
          name: principalUser?.name || 'Unassigned Principal',
          email: principalUser?.email || `principal@${school.code.toLowerCase()}.edu.in`,
          phone: principalUser?.phone || '+91 98765 43210',
        },
        totalStudents,
        totalTeachers,
        totalClasses,
        updatedAt: school.updatedAt.toISOString().split('T')[0],
      };
    }));

    return NextResponse.json({ count: formattedSchools.length, schools: formattedSchools });
  } catch (error: any) {
    console.error('Schools GET Error:', error);
    return NextResponse.json({ error: 'Failed to fetch schools' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, code, address, city, state, phone, email, principalName, principalEmail, principalPhone } = body;

    if (!name || !code) {
      return NextResponse.json({ error: 'School name and code are required' }, { status: 400 });
    }

    const cleanCode = code.toUpperCase().trim();
    const existing = await prisma.school.findFirst({
      where: { OR: [{ code: cleanCode }, { name: name.trim() }] }
    });

    if (existing) {
      return NextResponse.json({ error: 'School with this code or name already exists' }, { status: 409 });
    }

    // Create isolated School record
    const school = await prisma.school.create({
      data: {
        name: name.trim(),
        code: cleanCode,
        address: address || 'Main Campus',
        city: city || 'New Delhi',
        state: state || 'Delhi',
        phone: phone || '+91 11 2700 0000',
        email: email || `info@${cleanCode.toLowerCase()}.edu.in`,
        status: 'ACTIVE',
      }
    });

    // Bind Principal User Account directly to newly created schoolId
    if (principalEmail && principalName) {
      const hashedPass = await bcrypt.hash('principal123', 10);
      await prisma.user.upsert({
        where: { email: principalEmail.toLowerCase().trim() },
        update: {
          role: 'PRINCIPAL',
          name: principalName,
          phone: principalPhone,
          schoolId: school.id,
        },
        create: {
          schoolId: school.id,
          email: principalEmail.toLowerCase().trim(),
          name: principalName,
          password: hashedPass,
          role: 'PRINCIPAL',
          phone: principalPhone || '+91 98765 43210',
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(principalName)}&background=0270c7&color=fff`
        }
      }).catch(() => {});
    }

    return NextResponse.json({ message: 'School created successfully (starts completely empty)', school });
  } catch (error: any) {
    console.error('Create School Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create school' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, name, code, status, address, city, state, phone, email } = body;

    if (!id) return NextResponse.json({ error: 'School ID required' }, { status: 400 });

    const updated = await prisma.school.update({
      where: { id },
      data: {
        ...(name && { name: name.trim() }),
        ...(code && { code: code.toUpperCase().trim() }),
        ...(status && { status }),
        ...(address !== undefined && { address }),
        ...(city !== undefined && { city }),
        ...(state !== undefined && { state }),
        ...(phone !== undefined && { phone }),
        ...(email !== undefined && { email }),
      }
    });

    return NextResponse.json({ message: 'School updated successfully', school: updated });
  } catch (error: any) {
    console.error('Update School Error:', error);
    return NextResponse.json({ error: 'Failed to update school' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'School ID required' }, { status: 400 });

    if (id === 'school-default-mps') {
      return NextResponse.json({ error: 'Primary system school (Modern Public School) cannot be deleted' }, { status: 400 });
    }

    // Cascade delete in Prisma transaction to ensure zero foreign key errors!
    await prisma.$transaction([
      prisma.studentProfile.deleteMany({ where: { className: { schoolId: id } } }),
      prisma.teacherProfile.deleteMany({ where: { user: { schoolId: id } } }),
      prisma.user.deleteMany({ where: { schoolId: id } }),
      prisma.class.deleteMany({ where: { schoolId: id } }),
      prisma.notice.deleteMany({ where: { schoolId: id } }),
      prisma.transportRoute.deleteMany({ where: { schoolId: id } }),
      prisma.hostelRoom.deleteMany({ where: { schoolId: id } }),
      prisma.feeStructure.deleteMany({ where: { schoolId: id } }),
      prisma.school.delete({ where: { id } }),
    ]);

    return NextResponse.json({ message: 'School deleted successfully' });
  } catch (error: any) {
    console.error('Delete School Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete school' }, { status: 500 });
  }
}
