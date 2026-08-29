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
    const classId = searchParams.get('classId');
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

    const teachers = await prisma.teacherProfile.findMany({
      where: {
        AND: [
          { user: { schoolId: targetSchoolId } },
          classId ? { assignedClassId: classId } : {},
          query ? {
            OR: [
              { user: { name: { contains: query } } },
              { user: { email: { contains: query } } },
              { employeeId: { contains: query } },
              { designation: { contains: query } },
              { department: { contains: query } },
            ]
          } : {},
        ]
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            status: true,
            schoolId: true,
            school: { select: { id: true, name: true, code: true } }
          }
        }
      },
      orderBy: { employeeId: 'asc' }
    });

    // Fetch class details for assigned classes
    const formattedTeachers = await Promise.all(teachers.map(async (t) => {
      let assignedClass = null;
      if (t.assignedClassId) {
        assignedClass = await prisma.class.findUnique({
          where: { id: t.assignedClassId },
          select: { id: true, name: true, grade: true, section: true }
        });
      }
      return {
        id: t.id,
        userId: t.userId,
        employeeId: t.employeeId,
        name: t.user.name,
        email: t.user.email,
        phone: t.user.phone || '+91 98765 43210',
        status: t.user.status || 'ACTIVE',
        qualification: t.qualification,
        designation: t.designation,
        department: t.department,
        salary: t.salary,
        schoolId: t.user.schoolId,
        schoolName: t.user.school?.name || 'Assigned School',
        assignedClassId: t.assignedClassId,
        assignedClass: assignedClass,
        isClassTeacher: t.isClassTeacher,
      };
    }));

    return NextResponse.json({ count: formattedTeachers.length, teachers: formattedTeachers });
  } catch (error: any) {
    console.error('Teachers GET Error:', error);
    return NextResponse.json({ error: 'Failed to fetch teachers' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      phone,
      password,
      employeeId,
      qualification,
      designation,
      department,
      salary,
      schoolId,
      assignedClassId
    } = body;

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

    const empCode = employeeId || `EMP-${Date.now().toString().slice(-6)}`;
    const hashedPassword = await bcrypt.hash(password || 'teacher123', 10);

    // Create User record
    const user = await prisma.user.create({
      data: {
        schoolId: targetSchoolId,
        email: cleanEmail,
        name: name.trim(),
        password: hashedPassword,
        role: 'TEACHER',
        phone: phone || '+91 98765 43210',
        status: 'ACTIVE',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0270c7&color=fff`
      }
    });

    // Create TeacherProfile record
    const teacherProfile = await prisma.teacherProfile.create({
      data: {
        userId: user.id,
        employeeId: empCode,
        qualification: qualification || 'M.Sc, B.Ed',
        designation: designation || 'PGT Teacher',
        department: department || 'Academics',
        joinDate: new Date().toISOString().split('T')[0],
        salary: salary ? parseFloat(salary) : 65000,
        isClassTeacher: Boolean(assignedClassId),
        assignedClassId: assignedClassId || null,
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        action: 'CREATE_TEACHER',
        details: `Created Teacher ${user.name} (${empCode}) for school ${targetSchoolId}`,
        ipAddress: '127.0.0.1'
      }
    }).catch(() => {});

    return NextResponse.json({
      message: 'Teacher account and profile created successfully',
      teacher: { id: teacherProfile.id, userId: user.id, name: user.name, email: user.email }
    });
  } catch (error: any) {
    console.error('Create Teacher Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create teacher' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, userId, name, phone, status, password, qualification, designation, department, salary, assignedClassId } = body;

    if (!userId && !id) {
      return NextResponse.json({ error: 'Teacher ID or User ID required' }, { status: 400 });
    }

    // Resolve User ID
    let targetUserId = userId;
    if (!targetUserId && id) {
      const tp = await prisma.teacherProfile.findUnique({ where: { id } });
      if (tp) targetUserId = tp.userId;
    }

    if (!targetUserId) {
      return NextResponse.json({ error: 'Teacher user record not found' }, { status: 404 });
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

    // Update User table
    let userUpdateData: any = {};
    if (name) userUpdateData.name = name.trim();
    if (phone !== undefined) userUpdateData.phone = phone;
    if (status) userUpdateData.status = status;
    if (password) userUpdateData.password = await bcrypt.hash(password, 10);

    if (Object.keys(userUpdateData).length > 0) {
      await prisma.user.update({
        where: { id: targetUserId },
        data: userUpdateData,
      });
    }

    // Update TeacherProfile table
    let profileUpdateData: any = {};
    if (qualification) profileUpdateData.qualification = qualification;
    if (designation) profileUpdateData.designation = designation;
    if (department) profileUpdateData.department = department;
    if (salary !== undefined) profileUpdateData.salary = parseFloat(salary);
    if (assignedClassId !== undefined) {
      profileUpdateData.assignedClassId = assignedClassId || null;
      profileUpdateData.isClassTeacher = Boolean(assignedClassId);
    }

    if (Object.keys(profileUpdateData).length > 0) {
      await prisma.teacherProfile.update({
        where: { userId: targetUserId },
        data: profileUpdateData,
      });
    }

    return NextResponse.json({ message: 'Teacher details updated successfully' });
  } catch (error: any) {
    console.error('Update Teacher Error:', error);
    return NextResponse.json({ error: 'Failed to update teacher' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const id = searchParams.get('id');

    let targetUserId = userId;
    if (!targetUserId && id) {
      const tp = await prisma.teacherProfile.findUnique({ where: { id } });
      if (tp) targetUserId = tp.userId;
    }

    if (!targetUserId) {
      return NextResponse.json({ error: 'Teacher User ID required' }, { status: 400 });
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

    return NextResponse.json({ message: 'Teacher account deleted successfully' });
  } catch (error: any) {
    console.error('Delete Teacher Error:', error);
    return NextResponse.json({ error: 'Failed to delete teacher' }, { status: 500 });
  }
}
