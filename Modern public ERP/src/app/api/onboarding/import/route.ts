import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function getRowValue(row: any, targetKeys: string[]): string | undefined {
  if (!row || typeof row !== 'object') return undefined;
  const rowKeys = Object.keys(row);
  for (const k of rowKeys) {
    const cleanKey = k.toLowerCase().replace(/[^a-z0-9]/g, '');
    for (const target of targetKeys) {
      const cleanTarget = target.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (cleanKey === cleanTarget) {
        const val = row[k];
        return val !== undefined && val !== null ? String(val).trim() : undefined;
      }
    }
  }
  return undefined;
}

export async function POST(req: Request) {
  try {
    const { rows, schoolId } = await req.json();

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'No student rows provided for import.' }, { status: 400 });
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
      return NextResponse.json({ error: 'School ID is required for import.' }, { status: 400 });
    }

    const defaultPassword = await bcrypt.hash('password123', 10);

    const classCache = new Map<string, string>();

    const getClassId = async (className: string, section: string): Promise<string> => {
      const cacheKey = `${className.trim()}_${section.trim()}`;
      if (classCache.has(cacheKey)) return classCache.get(cacheKey)!;

      let cls = await prisma.class.findFirst({
        where: {
          schoolId: targetSchoolId,
          name: className.trim(),
        }
      });

      if (!cls) {
        const gradeMatch = className.match(/\d+/);
        const gradeNum = gradeMatch ? parseInt(gradeMatch[0], 10) : 10;

        cls = await prisma.class.create({
          data: {
            schoolId: targetSchoolId,
            name: className.trim(),
            grade: gradeNum,
            section: section.trim() || 'A',
          }
        });
      }

      classCache.set(cacheKey, cls.id);
      return cls.id;
    };

    let importedCount = 0;
    let skippedCount = 0;
    const errors: Array<{ row: number; reason: string }> = [];

    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      const rowNumber = index + 1;

      const admissionNo = getRowValue(row, ['Admission Number', 'admissionNo', 'Admission No', 'Admission', 'Student ID', 'ID']);
      const name = getRowValue(row, ['Student Name', 'name', 'Full Name', 'StudentName', 'Name']);
      const email = getRowValue(row, ['Email', 'email', 'Email Address', 'Student Email']) || (admissionNo ? `student.${admissionNo.toLowerCase().replace(/[^a-z0-9]/g, '')}@modernpublic.edu.in` : undefined);
      const guardianName = getRowValue(row, ['Father Name', 'guardianName', 'Guardian Name', 'Father', 'Parent Name']) || 'Guardian Parent';
      const guardianPhone = getRowValue(row, ['Guardian Contact', 'phone', 'guardianPhone', 'Mobile Number', 'Mobile', 'Phone']) || '+91 98765 43210';
      const gender = getRowValue(row, ['Gender', 'gender', 'Sex']) || 'Male';
      const dob = getRowValue(row, ['Date Of Birth', 'dob', 'DOB', 'Birth Date']) || '2009-08-14';
      const classNameStr = getRowValue(row, ['Class', 'className', 'Class Name', 'Grade']) || 'Class 10-A';
      const section = getRowValue(row, ['Section', 'section', 'Sec']) || 'A';

      if (!name || !admissionNo || !email) {
        errors.push({ row: rowNumber, reason: 'Missing required Student Name, Admission Number, or Email.' });
        skippedCount++;
        continue;
      }

      const classId = await getClassId(classNameStr, section);

      // Duplicate checks
      const existingUser = await prisma.user.findUnique({ where: { email } });
      const existingProfile = await prisma.studentProfile.findUnique({ where: { admissionNo } });

      if (existingUser || existingProfile) {
        errors.push({ row: rowNumber, reason: `Duplicate Email (${email}) or Admission Number (${admissionNo}) already exists.` });
        skippedCount++;
        continue;
      }

      try {
        const user = await prisma.user.create({
          data: {
            schoolId: targetSchoolId,
            email,
            password: defaultPassword,
            name,
            role: 'STUDENT',
            phone: guardianPhone,
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0270c7&color=fff`,
          },
        });

        await prisma.studentProfile.create({
          data: {
            userId: user.id,
            admissionNo,
            rollNumber: `${1000 + index}`,
            classId,
            section,
            dob,
            gender,
            guardianName,
            guardianPhone,
            guardianEmail: email,
          },
        });

        importedCount++;
      } catch (err: any) {
        errors.push({ row: rowNumber, reason: `Database Insert Error: ${err.message}` });
        skippedCount++;
      }
    }

    return NextResponse.json({
      message: `Bulk CSV import processing completed.`,
      summary: {
        totalRows: rows.length,
        importedCount,
        skippedCount,
        errors,
      },
    });
  } catch (error: any) {
    console.error('CSV Import Error:', error);
    return NextResponse.json({ error: 'Failed to process CSV import' }, { status: 500 });
  }
}
