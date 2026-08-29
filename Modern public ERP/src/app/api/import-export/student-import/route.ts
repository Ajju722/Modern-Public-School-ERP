import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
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
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No CSV or Excel (.csv, .xlsx, .xls) file provided' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let workbook;
    try {
      workbook = XLSX.read(buffer, { type: 'buffer' });
    } catch (e: any) {
      return NextResponse.json({ error: `Failed to parse CSV/Excel file: ${e.message}` }, { status: 400 });
    }

    const defaultPassword = await bcrypt.hash('password123', 10);
    
    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;

    let targetSchoolId: string | null = null;
    if (token) {
      const decoded = await verifyToken(token);
      if (decoded && decoded.schoolId) {
        targetSchoolId = decoded.schoolId;
      }
    }

    if (!targetSchoolId) {
      return NextResponse.json({ error: 'School ID is required for import.' }, { status: 400 });
    }

    let totalRows = 0;
    let importedCount = 0;
    let skippedCount = 0;
    const errors: Array<{ sheet: string; row: number; reason: string }> = [];

    // Class lookup cache: name -> classId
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
        // Extract numeric grade if present or default to 10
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

    // Process each worksheet tab (skipping Instructions & Master Data)
    for (const sheetName of workbook.SheetNames) {
      if (sheetName === 'Instructions' || sheetName === 'Master Data') continue;

      const worksheet = workbook.Sheets[sheetName];
      const jsonRows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      for (let idx = 0; idx < jsonRows.length; idx++) {
        const row = jsonRows[idx];
        const rowNum = idx + 2;
        totalRows++;

        const admissionNo = getRowValue(row, ['Admission Number', 'admissionNo', 'Admission No', 'Admission', 'Student ID', 'ID']);
        const name = getRowValue(row, ['Student Name', 'name', 'Full Name', 'StudentName', 'Name']);
        const email = getRowValue(row, ['Email', 'email', 'Email Address', 'Student Email']);
        const rollNumber = getRowValue(row, ['Roll Number', 'rollNumber', 'Roll No', 'Roll']) || `${1000 + idx}`;
        const classNameStr = getRowValue(row, ['Class', 'className', 'Class Name', 'Grade']) || sheetName;
        const section = getRowValue(row, ['Section', 'section', 'Sec']) || 'A';
        const dob = getRowValue(row, ['Date Of Birth', 'dob', 'DOB', 'Birth Date']) || '2009-08-14';
        const gender = getRowValue(row, ['Gender', 'gender', 'Sex']) || 'Male';
        const fatherName = getRowValue(row, ['Father Name', 'guardianName', 'Guardian Name', 'Father', 'Parent Name']) || 'Parent';
        const phone = getRowValue(row, ['Mobile Number', 'phone', 'guardianPhone', 'Guardian Contact', 'Mobile', 'Contact', 'Phone']) || '+91 98765 43210';

        const finalEmail = email || (admissionNo ? `student.${admissionNo.toLowerCase().replace(/[^a-z0-9]/g, '')}@modernpublic.edu.in` : undefined);

        if (!name || !admissionNo || !finalEmail) {
          errors.push({ sheet: sheetName, row: rowNum, reason: 'Missing required Student Name, Admission Number, or Email.' });
          skippedCount++;
          continue;
        }

        // Dynamic Class Resolution
        const classId = await getClassId(classNameStr, section);

        // Duplicate checks
        const existingUser = await prisma.user.findUnique({ where: { email: finalEmail } });
        const existingProfile = await prisma.studentProfile.findUnique({ where: { admissionNo } });

        if (existingUser || existingProfile) {
          errors.push({ sheet: sheetName, row: rowNum, reason: `Duplicate Email (${finalEmail}) or Admission Number (${admissionNo}) already exists.` });
          skippedCount++;
          continue;
        }

        try {
          const user = await prisma.user.create({
            data: {
              schoolId: targetSchoolId,
              email: finalEmail,
              password: defaultPassword,
              name,
              role: 'STUDENT',
              phone,
              avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0270c7&color=fff`,
            },
          });

          await prisma.studentProfile.create({
            data: {
              userId: user.id,
              admissionNo,
              rollNumber,
              classId,
              section,
              dob,
              gender,
              guardianName: fatherName,
              guardianPhone: phone,
              guardianEmail: finalEmail,
            },
          });

          importedCount++;
        } catch (err: any) {
          errors.push({ sheet: sheetName, row: rowNum, reason: `Database Error: ${err.message}` });
          skippedCount++;
        }
      }
    }

    // Log Audit
    await prisma.auditLog.create({
      data: {
        userName: 'Super Admin Import Center',
        action: 'DYNAMIC_CLASS_STUDENT_IMPORT',
        details: `Imported ${importedCount} students across classes. Skipped ${skippedCount}.`,
        ipAddress: '127.0.0.1',
      }
    }).catch(() => {});

    return NextResponse.json({
      message: 'Dynamic multi-class student import completed.',
      summary: {
        totalRows,
        importedCount,
        skippedCount,
        errors,
      },
    });
  } catch (error: any) {
    console.error('Dynamic Excel/CSV Import Error:', error);
    return NextResponse.json({ error: 'Failed to process import file' }, { status: 500 });
  }
}
