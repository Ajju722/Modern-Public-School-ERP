import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';
    const classId = searchParams.get('classId');
    const section = searchParams.get('section');
    const paramSchoolId = searchParams.get('schoolId');

    // Teacher RBAC scoping: If request is authenticated by Teacher, limit to assigned class
    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;
    const cookieSchoolId = cookieStore.get('edusphere_school_id')?.value;
    let teacherClassFilter: string | null = null;
    let decodedToken: any = null;

    if (token) {
      decodedToken = await verifyToken(token);
      if (decodedToken && decodedToken.role === 'TEACHER') {
        const teacherUser = await prisma.user.findUnique({
          where: { id: decodedToken.id },
          include: { teacherProfile: true }
        });
        if (teacherUser?.teacherProfile?.assignedClassId) {
          teacherClassFilter = teacherUser.teacherProfile.assignedClassId;
        }
      }
    }

    let targetSchoolId: string | null = null;
    if (decodedToken) {
      if (decodedToken.role !== 'SUPER_ADMIN') {
        targetSchoolId = decodedToken.schoolId || null;
      } else {
        targetSchoolId = paramSchoolId && paramSchoolId !== 'null' && paramSchoolId !== 'undefined' && paramSchoolId !== 'ALL' ? paramSchoolId : (cookieSchoolId && cookieSchoolId !== 'null' && cookieSchoolId !== 'undefined' && cookieSchoolId !== 'ALL' ? cookieSchoolId : decodedToken.schoolId) || null;
      }
    }

    if (!targetSchoolId) {
      return NextResponse.json({ error: 'School context is missing' }, { status: 400 });
    }

    const targetClassId = teacherClassFilter || classId;

    const students = await prisma.studentProfile.findMany({
      where: {
        AND: [
          query ? {
            OR: [
              { user: { name: { contains: query } } },
              { admissionNo: { contains: query } },
              { rollNumber: { contains: query } },
              { guardianName: { contains: query } },
              { guardianPhone: { contains: query } },
              { className: { name: { contains: query } } },
              { section: { contains: query } },
            ]
          } : {},
          targetClassId && targetClassId !== 'ALL' ? { classId: targetClassId } : {},
          section && section !== 'ALL' ? { section } : {},
          { className: { schoolId: targetSchoolId } },
        ]
      },
      include: {
        user: true,
        className: true,
        transportRoute: true,
        hostelRoom: true,
        feePayments: true,
        attendances: true,
        examResults: true,
      },
      orderBy: [
        { className: { name: 'asc' } },
        { section: 'asc' },
        { rollNumber: 'asc' }
      ],
    });

    return NextResponse.json({ count: students.length, students });
  } catch (error) {
    console.error('Students GET Error:', error);
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;

    if (token) {
      const decoded = await verifyToken(token);
      if (!decoded || (decoded.role !== 'SUPER_ADMIN' && decoded.role !== 'PRINCIPAL')) {
        return NextResponse.json(
          { error: 'Forbidden. Only Super Admin or Principal can create student accounts.' },
          { status: 403 }
        );
      }
    }

    const body = await req.json();
    const { name, email, rollNumber, admissionNo, guardianName, guardianPhone, gender, dob, classId, section, schoolId } = body;

    if (!name || !email || !admissionNo || !rollNumber || !schoolId) {
      return NextResponse.json({ error: 'Missing required student fields or schoolId' }, { status: 400 });
    }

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
    const existingUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existingUser) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 409 });
    }

    const defaultPassword = await bcrypt.hash('password123', 10);

    // Create User record in DB
    const user = await prisma.user.create({
      data: {
        schoolId: targetSchoolId,
        email: cleanEmail,
        name: name.trim(),
        password: defaultPassword,
        role: 'STUDENT',
        phone: guardianPhone,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0270c7&color=fff`
      }
    });

    // Create StudentProfile linked to User
    const studentProfile = await prisma.studentProfile.create({
      data: {
        userId: user.id,
        admissionNo,
        rollNumber,
        classId: classId || (await prisma.class.findFirst({ where: targetSchoolId ? { schoolId: targetSchoolId } : {} }))?.id || '',
        section: section || 'A',
        dob: dob || '2009-08-14',
        gender: gender || 'Male',
        guardianName: guardianName || 'Parent Guardian',
        guardianPhone: guardianPhone || '+91 98765 43210',
      },
      include: { user: true, className: true }
    });

    return NextResponse.json({ message: 'Student user created successfully', studentProfile });
  } catch (error: any) {
    console.error('Create Student POST Error:', error);
    return NextResponse.json({ error: 'Failed to create student account' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, userId, name, guardianName, guardianPhone, rollNumber, classId, section, gender, password } = body;

    if (!id && !userId) {
      return NextResponse.json({ error: 'Student Profile ID or User ID required' }, { status: 400 });
    }

    let targetUserId = userId;
    let targetProfileId = id;

    if (!targetUserId && targetProfileId) {
      const sp = await prisma.studentProfile.findUnique({ where: { id: targetProfileId } });
      if (sp) targetUserId = sp.userId;
    }

    if (targetUserId) {
      const cookieStore = cookies();
      const token = cookieStore.get('edusphere_token')?.value;
      if (token) {
        const decoded = await verifyToken(token);
        if (decoded && decoded.role !== 'SUPER_ADMIN') {
          const checkUser = await prisma.user.findUnique({ where: { id: targetUserId } });
          if (!checkUser || checkUser.schoolId !== decoded.schoolId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
          }
        }
      }

      let userUpdate: any = {};
      if (name) userUpdate.name = name.trim();
      if (guardianPhone) userUpdate.phone = guardianPhone;
      if (password) userUpdate.password = await bcrypt.hash(password, 10);

      if (Object.keys(userUpdate).length > 0) {
        await prisma.user.update({
          where: { id: targetUserId },
          data: userUpdate,
        });
      }
    }

    if (targetProfileId) {
      let profileUpdate: any = {};
      if (guardianName) profileUpdate.guardianName = guardianName;
      if (guardianPhone) profileUpdate.guardianPhone = guardianPhone;
      if (rollNumber) profileUpdate.rollNumber = rollNumber;
      if (classId) profileUpdate.classId = classId;
      if (section) profileUpdate.section = section;
      if (gender) profileUpdate.gender = gender;

      if (Object.keys(profileUpdate).length > 0) {
        await prisma.studentProfile.update({
          where: { id: targetProfileId },
          data: profileUpdate,
        });
      }
    }

    return NextResponse.json({ message: 'Student details updated successfully' });
  } catch (error: any) {
    console.error('Update Student Error:', error);
    return NextResponse.json({ error: 'Failed to update student profile' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const id = searchParams.get('id');

    let targetUserId = userId;
    if (!targetUserId && id) {
      const sp = await prisma.studentProfile.findUnique({ where: { id } });
      if (sp) targetUserId = sp.userId;
    }

    if (!targetUserId) {
      return NextResponse.json({ error: 'Student User ID required' }, { status: 400 });
    }

    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;
    if (token) {
      const decoded = await verifyToken(token);
      if (decoded && decoded.role !== 'SUPER_ADMIN') {
        const checkUser = await prisma.user.findUnique({ where: { id: targetUserId } });
        if (!checkUser || checkUser.schoolId !== decoded.schoolId) {
          return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }
      }
    }

    await prisma.user.delete({ where: { id: targetUserId } });

    return NextResponse.json({ message: 'Student account deleted successfully' });
  } catch (error: any) {
    console.error('Delete Student Error:', error);
    return NextResponse.json({ error: 'Failed to delete student account' }, { status: 500 });
  }
}
