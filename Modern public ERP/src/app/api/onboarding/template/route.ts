import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const csvHeaders = [
    'Student Name',
    'Admission Number',
    'Academic Session',
    'Class',
    'Section',
    'DOB',
    'Gender',
    'Father Name',
    'Mother Name',
    'Guardian Contact',
    'Email',
    'Address',
    'Blood Group',
    'Transport',
    'Hostel'
  ].join(',');

  const sampleRow1 = [
    'Rahul Sharma',
    'MPS-2026-901',
    '2026-27',
    'Class 10',
    'A',
    '2009-05-12',
    'Male',
    'Suresh Sharma',
    'Sunita Sharma',
    '+91 98111 22334',
    'rahul.s@modernpublic.edu.in',
    'H-12 Rohini Sector 15 New Delhi',
    'B+',
    'Route 1',
    'Block A Room 101'
  ].join(',');

  const sampleRow2 = [
    'Priya Verma',
    'MPS-2026-902',
    '2026-27',
    'Class 10',
    'A',
    '2009-09-20',
    'Female',
    'Anil Verma',
    'Kavita Verma',
    '+91 98222 33445',
    'priya.v@modernpublic.edu.in',
    'B-45 Pitampura New Delhi',
    'O+',
    'Route 1',
    'None'
  ].join(',');

  const csvContent = `${csvHeaders}\n${sampleRow1}\n${sampleRow2}`;

  return new NextResponse(csvContent, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="EduSphere360_Student_Import_Template.csv"',
    },
  });
}
