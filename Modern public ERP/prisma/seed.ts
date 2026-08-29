import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Clearing old demo data and seeding pristine baseline schema...');

  // 1. Clear all old demo student and transactional records
  await prisma.attendance.deleteMany({});
  await prisma.feePayment.deleteMany({});
  await prisma.examResult.deleteMany({});
  await prisma.homeworkSubmission.deleteMany({});
  await prisma.bookIssue.deleteMany({});
  await prisma.visitorLog.deleteMany({});
  await prisma.admissionEnquiry.deleteMany({});
  await prisma.certificate.deleteMany({});
  await prisma.transferCertificate.deleteMany({});
  await prisma.alumni.deleteMany({});
  await prisma.studentProfile.deleteMany({});
  await prisma.parentProfile.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.feeStructure.deleteMany({});
  await prisma.exam.deleteMany({});
  await prisma.homework.deleteMany({});
  await prisma.subject.deleteMany({});
  await prisma.busStop.deleteMany({});
  await prisma.transportRoute.deleteMany({});
  await prisma.hostelRoom.deleteMany({});
  await prisma.class.deleteMany({});
  await prisma.school.deleteMany({});

  console.log('✨ All old demo records wiped clean!');

  // 2. Create Pristine Default Tenant School
  const defaultSchool = await prisma.school.create({
    data: {
      id: 'school-default-mps',
      name: 'Modern Public School',
      code: 'MPS-001',
      address: 'Block B, Sector 8, Pitampura, New Delhi - 110034',
      phone: '+91 11 2731 4589',
      email: 'info@modernpublic.edu.in',
      status: 'ACTIVE',
    },
  });

  const defaultPassword = await bcrypt.hash('password123', 10);

  // 3. Create Master Data: Academic Sessions
  await prisma.academicSession.upsert({
    where: { year: '2026-27' },
    update: { isCurrent: true },
    create: {
      year: '2026-27',
      startDate: '2026-04-01',
      endDate: '2027-03-31',
      isCurrent: true,
    },
  });

  // 4. Create Master Data: School Houses
  const houses = [
    { name: 'Tagore House', color: '#0270c7' },
    { name: 'Ashoka House', color: '#059669' },
    { name: 'Raman House', color: '#d97706' },
    { name: 'Shivaji House', color: '#e11d48' },
  ];
  for (const h of houses) {
    await prisma.schoolHouse.upsert({
      where: { name: h.name },
      update: { color: h.color },
      create: h,
    });
  }

  // 5. Create Master Data: Fee Categories
  const feeCats = ['TUITION', 'TRANSPORT', 'HOSTEL', 'EXAMINATION', 'MISC'];
  for (const fc of feeCats) {
    await prisma.feeCategory.upsert({
      where: { name: fc },
      update: {},
      create: { name: fc, description: `${fc} Fee Component` },
    });
  }

  // 6. Create Core Staff & Administrative Accounts (ZERO Student / Parent records)
  const coreStaffAccounts = [
    { email: 'superadmin@edusphere360.com', name: 'Dr. Rajesh Sharma', role: 'SUPER_ADMIN', phone: '+91 98765 43210' },
    { email: 'owner@edusphere360.com', name: 'Vikramaditya Singhania', role: 'SCHOOL_OWNER', phone: '+91 98765 43211' },
    { email: 'principal@modernpublic.edu.in', name: 'Dr. Sunita Deshmukh', role: 'PRINCIPAL', phone: '+91 98765 43212' },
    { email: 'vp@modernpublic.edu.in', name: 'Prof. Ramesh Anand', role: 'VICE_PRINCIPAL', phone: '+91 98765 43213' },
    { email: 'accountant@modernpublic.edu.in', name: 'Sanjay Verma', role: 'ACCOUNTANT', phone: '+91 98765 43214' },
    { email: 'reception@modernpublic.edu.in', name: 'Meenakshi Kapoor', role: 'RECEPTIONIST', phone: '+91 98765 43215' },
    { email: 'teacher@modernpublic.edu.in', name: 'Anita Roy', role: 'TEACHER', phone: '+91 98765 43216' },
    { email: 'librarian@modernpublic.edu.in', name: 'Hardeep Singh', role: 'LIBRARIAN', phone: '+91 98765 43219' },
    { email: 'transport@modernpublic.edu.in', name: 'Gurpreet Gill', role: 'TRANSPORT_MANAGER', phone: '+91 98765 43220' },
    { email: 'hr@modernpublic.edu.in', name: 'Pooja Bhatia', role: 'HR_MANAGER', phone: '+91 98765 43221' },
    { email: 'hostel@modernpublic.edu.in', name: 'Capt. R. S. Rathore', role: 'HOSTEL_MANAGER', phone: '+91 98765 43222' },
  ];

  for (const u of coreStaffAccounts) {
    await prisma.user.create({
      data: {
        schoolId: defaultSchool.id,
        email: u.email,
        password: defaultPassword,
        name: u.name,
        role: u.role,
        phone: u.phone,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=0270c7&color=fff`,
      },
    });
  }

  // 7. Create Baseline Master Structure: Class & Subjects
  const primaryClass = await prisma.class.create({
    data: { schoolId: defaultSchool.id, name: 'Class 10-A', grade: 10, section: 'A' },
  });

  const subjectsData = [
    { name: 'Mathematics', code: 'MATH-10' },
    { name: 'Physics', code: 'PHY-10' },
    { name: 'Chemistry', code: 'CHEM-10' },
    { name: 'English Literature', code: 'ENG-10' },
  ];
  for (const sub of subjectsData) {
    await prisma.subject.create({
      data: { name: sub.name, code: sub.code, classId: primaryClass.id },
    });
  }

  // 8. Create Baseline Transport Route
  await prisma.transportRoute.create({
    data: {
      schoolId: defaultSchool.id,
      routeName: 'Route 1 - Rohini & Pitampura Express',
      vehicleNo: 'DL 01 EX 4589',
      driverName: 'Balwan Singh',
      driverPhone: '+91 98112 33445',
      capacity: 45,
      status: 'IDLE',
    },
  });

  console.log('🚀 Pristine database baseline ready with 0 student records!');
}

main()
  .catch((e) => {
    console.error('❌ Error during database baseline reset:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
