import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const STANDARD_CLASSES = [
  { name: 'Pre Nursery', grade: 0, sections: ['A', 'B'] },
  { name: 'Nursery', grade: 0, sections: ['A', 'B'] },
  { name: 'LKG', grade: 0, sections: ['A', 'B'] },
  { name: 'UKG', grade: 0, sections: ['A', 'B'] },
  { name: 'Class 1', grade: 1, sections: ['A', 'B', 'C'] },
  { name: 'Class 2', grade: 2, sections: ['A', 'B', 'C'] },
  { name: 'Class 3', grade: 3, sections: ['A', 'B', 'C'] },
  { name: 'Class 4', grade: 4, sections: ['A', 'B', 'C'] },
  { name: 'Class 5', grade: 5, sections: ['A', 'B', 'C'] },
  { name: 'Class 6', grade: 6, sections: ['A', 'B', 'C', 'D'] },
  { name: 'Class 7', grade: 7, sections: ['A', 'B', 'C', 'D'] },
  { name: 'Class 8', grade: 8, sections: ['A', 'B', 'C', 'D'] },
  { name: 'Class 9', grade: 9, sections: ['A', 'B', 'C', 'D'] },
  { name: 'Class 10', grade: 10, sections: ['A', 'B', 'C', 'D'] },
  { name: 'Class 11 Science', grade: 11, sections: ['A', 'B'] },
  { name: 'Class 11 Commerce', grade: 11, sections: ['A', 'B'] },
  { name: 'Class 11 Arts', grade: 11, sections: ['A', 'B'] },
  { name: 'Class 12 Science', grade: 12, sections: ['A', 'B'] },
  { name: 'Class 12 Commerce', grade: 12, sections: ['A', 'B'] },
  { name: 'Class 12 Arts', grade: 12, sections: ['A', 'B'] },
];

export async function GET() {
  try {
    // 1. Ensure Default School Record Exists
    let school = await prisma.school.findFirst();
    if (!school) {
      return NextResponse.json({ error: 'No school exists in the database. Please complete onboarding first.' }, { status: 400 });
    }
    const schoolId = school.id;

    // 2. Ensure all 20 standard classes exist in DB
    const classMap = new Map<string, string>(); // className -> classId

    for (const def of STANDARD_CLASSES) {
      let cls = await prisma.class.findFirst({
        where: { name: def.name }
      });
      if (!cls) {
        cls = await prisma.class.create({
          data: {
            schoolId,
            name: def.name,
            grade: def.grade,
            section: 'A',
          }
        });
      }
      classMap.set(def.name, cls.id);
    }

    // 3. Fetch all student profiles
    const students = await prisma.studentProfile.findMany({
      orderBy: { admissionNo: 'asc' }
    });

    const totalStudents = students.length;
    let updatedCount = 0;
    const sections = ['A', 'B', 'C', 'D'];

    for (let i = 0; i < totalStudents; i++) {
      const student = students[i];

      let classIdx = 0;
      if (student.dob) {
        const year = parseInt(student.dob.split('-')[0] || '2015', 10);
        if (year >= 2023) classIdx = 0; // Pre Nursery
        else if (year === 2022) classIdx = 1; // Nursery
        else if (year === 2021) classIdx = 2; // LKG
        else if (year === 2020) classIdx = 3; // UKG
        else if (year === 2019) classIdx = 4; // Class 1
        else if (year === 2018) classIdx = 5; // Class 2
        else if (year === 2017) classIdx = 6; // Class 3
        else if (year === 2016) classIdx = 7; // Class 4
        else if (year === 2015) classIdx = 8; // Class 5
        else if (year === 2014) classIdx = 9; // Class 6
        else if (year === 2013) classIdx = 10; // Class 7
        else if (year === 2012) classIdx = 11; // Class 8
        else if (year === 2011) classIdx = 12; // Class 9
        else if (year === 2010) classIdx = 13; // Class 10
        else if (year === 2009) classIdx = 14 + (i % 3); // Class 11 Science/Commerce/Arts
        else classIdx = 17 + (i % 3); // Class 12 Science/Commerce/Arts
      } else {
        classIdx = i % STANDARD_CLASSES.length;
      }

      const targetDef = STANDARD_CLASSES[classIdx] || STANDARD_CLASSES[0];
      const targetClassId = classMap.get(targetDef.name);
      const targetSection = sections[i % targetDef.sections.length];

      if (targetClassId) {
        await prisma.studentProfile.update({
          where: { id: student.id },
          data: {
            classId: targetClassId,
            section: targetSection,
          }
        });
        updatedCount++;
      }
    }

    return NextResponse.json({
      message: 'Successfully redistributed and rebound student profiles to Indian curriculum classes & sections.',
      totalStudents,
      updatedCount,
      totalClasses: classMap.size,
    });
  } catch (error: any) {
    console.error('Rebind Classes Error Detailed:', error);
    return NextResponse.json({ error: error.message || String(error) }, { status: 500 });
  }
}
