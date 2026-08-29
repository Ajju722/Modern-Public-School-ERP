import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const workbook = XLSX.utils.book_new();

    // 1. Sheet 1: Instructions & Rules
    const instructionsData = [
      ['EDUSPHERE360 - STUDENT IMPORT WORKBOOK INSTRUCTIONS'],
      [''],
      ['1. DO NOT modify the header row (Row 1) in any class sheet.'],
      ['2. Fill each student row under their respective Class Sheet tab (e.g. Class 10, Class 12 Science).'],
      ['3. Use the Section column inside each class sheet to specify section (e.g. A, B, C).'],
      ['4. Required Fields: Admission Number, Student Name, Roll Number, Section, Date Of Birth, Gender, Father Name, Mobile Number, Email.'],
      ['5. Date format must be YYYY-MM-DD (e.g. 2009-08-14).'],
      ['6. Admission Number and Email must be unique across the school.'],
    ];
    const instructionsSheet = XLSX.utils.aoa_to_sheet(instructionsData);
    XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instructions');

    // 2. Sheet 2: Master Data Reference
    const sessions = await prisma.academicSession.findMany({ select: { year: true } });
    const houses = await prisma.schoolHouse.findMany({ select: { name: true } });
    const routes = await prisma.transportRoute.findMany({ select: { routeName: true } });

    const masterData = [
      ['ACADEMIC SESSIONS', 'SCHOOL HOUSES', 'TRANSPORT ROUTES'],
      ...(Array.from({ length: Math.max(sessions.length, houses.length, routes.length) }).map((_, i) => [
        sessions[i]?.year || '',
        houses[i]?.name || '',
        routes[i]?.routeName || '',
      ])),
    ];
    const masterSheet = XLSX.utils.aoa_to_sheet(masterData);
    XLSX.utils.book_append_sheet(workbook, masterSheet, 'Master Data');

    // 3. Class Sheets (Pre Nursery to Class 12 Streams)
    const classSheets = [
      'Pre Nursery', 'Nursery', 'LKG', 'UKG',
      'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
      'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
      'Class 11 Science', 'Class 11 Commerce', 'Class 11 Arts',
      'Class 12 Science', 'Class 12 Commerce', 'Class 12 Arts'
    ];

    const studentHeaders = [
      'Admission Number', 'Student Name', 'Roll Number', 'Academic Session', 'Class', 'Section',
      'Date Of Birth', 'Gender', 'Blood Group', 'Religion', 'Nationality',
      'Father Name', 'Mother Name', 'Guardian Name', 'Guardian Relation',
      'Mobile Number', 'Alternate Mobile', 'Email',
      'Address', 'City', 'State', 'PIN Code', 'Aadhaar',
      'Previous School', 'Admission Date', 'Transport Required', 'Transport Route',
      'Hostel Required', 'School House', 'Emergency Contact', 'Medical Notes', 'Student Status', 'Photo File Name'
    ];

    const sampleData = [
      studentHeaders,
      [
        'MPS-2026-101', 'Aarav Sharma', '1001', '2026-27', 'Class 10', 'A',
        '2009-05-14', 'Male', 'B+', 'Hinduism', 'Indian',
        'Suresh Sharma', 'Sunita Sharma', 'Suresh Sharma', 'Father',
        '+91 98765 43210', '+91 98111 22334', 'aarav.s@modernpublic.edu.in',
        'H-34 Pitampura Sector 8', 'New Delhi', 'Delhi', '110034', '9988-7766-5544',
        'St. Xavier School', '2026-04-01', 'Yes', 'Route 1 - Rohini Express',
        'No', 'Tagore House', '+91 98765 43210', 'None', 'ACTIVE', 'aarav.jpg'
      ]
    ];

    for (const className of classSheets) {
      const sheet = XLSX.utils.aoa_to_sheet(sampleData);
      XLSX.utils.book_append_sheet(workbook, sheet, className.substring(0, 31));
    }

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });

    return new NextResponse(excelBuffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="EduSphere360_Student_Import_Master.xlsx"',
      },
    });
  } catch (error: any) {
    console.error('Excel Template Error:', error);
    return NextResponse.json({ error: 'Failed to generate Excel template' }, { status: 500 });
  }
}
