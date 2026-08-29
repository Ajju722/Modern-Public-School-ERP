const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_edusphere_key_2026';

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, schoolId: user.schoolId },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

async function runTests() {
  console.log("=== SPRINT 1 TENANT ISOLATION VERIFICATION ===");

  // TEST 1
  console.log("\\n--- TEST 1: SCHOOL CREATION ---");
  const schoolA = await prisma.school.create({ data: { name: 'School A', code: 'SCH-A', status: 'ACTIVE' } });
  const schoolB = await prisma.school.create({ data: { name: 'School B', code: 'SCH-B', status: 'ACTIVE' } });
  const principalA = await prisma.user.create({ data: { schoolId: schoolA.id, email: 'principal@sch-a.com', name: 'Principal A', role: 'PRINCIPAL', password: 'pwd' } });
  const principalB = await prisma.user.create({ data: { schoolId: schoolB.id, email: 'principal@sch-b.com', name: 'Principal B', role: 'PRINCIPAL', password: 'pwd' } });

  console.log(`School A Created: ID=${schoolA.id}`);
  console.log(`School B Created: ID=${schoolB.id}`);
  console.log(`Principal A Created: ${principalA.email} (School: ${principalA.schoolId})`);
  console.log(`Principal B Created: ${principalB.email} (School: ${principalB.schoolId})`);

  // TEST 2
  console.log("\\n--- TEST 2: DATABASE VERIFICATION ---");
  const checkDb = async (schoolId) => ({
      Users: await prisma.user.count({ where: { schoolId } }),
      Students: await prisma.studentProfile.count({ where: { className: { schoolId } } }),
      Teachers: await prisma.teacherProfile.count({ where: { user: { schoolId } } }),
      Classes: await prisma.class.count({ where: { schoolId } }),
      Attendance: await prisma.attendance.count({ where: { student: { className: { schoolId } } } }),
      FeePayment: await prisma.feePayment.count({ where: { feeStructure: { schoolId } } }),
      Notice: await prisma.notice.count({ where: { schoolId } }),
      Homework: await prisma.homework.count({ where: { class: { schoolId } } }),
      Library: await prisma.libraryBook.count({ where: { schoolId } }),
      Transport: await prisma.transportRoute.count({ where: { schoolId } }),
  });

  const dbA = await checkDb(schoolA.id);
  const dbB = await checkDb(schoolB.id);
  console.log(`School A Initial DB:`, dbA);
  console.log(`School B Initial DB:`, dbB);

  // TEST 3
  console.log("\\n--- TEST 3: CLEAN ONBOARDING DASHBOARD ---");
  const tokenB = generateToken(principalB);
  try {
    const res = await fetch('http://127.0.0.1:3000/api/dashboard/stats', {
      headers: { 'Authorization': `Bearer ${tokenB}`, 'Cookie': `edusphere_token=${tokenB}` }
    });
    const dashboardB = await res.json();
    console.log(`School B Dashboard Stats API Result:`, dashboardB.stats);
  } catch (e) {
    console.log("Error hitting dashboard stats API:", e.message);
  }

  // TEST 4
  console.log("\\n--- TEST 4: TENANT ISOLATION ---");
  const classA = await prisma.class.create({ data: { schoolId: schoolA.id, name: 'Grade 10', grade: 10, section: 'A' } });
  const studentUserA = await prisma.user.create({ data: { schoolId: schoolA.id, email: 'stu@a.com', name: 'Student A', role: 'STUDENT', password: 'pwd' } });
  await prisma.studentProfile.create({ data: { userId: studentUserA.id, admissionNo: 'A001', rollNumber: '1', classId: classA.id, section: 'A', dob: '2010-01-01', gender: 'Male', guardianName: 'Guard A', guardianPhone: '123' } });
  const noticeA = await prisma.notice.create({ data: { schoolId: schoolA.id, title: 'Notice A', content: 'Content A', targetRole: 'ALL', priority: 'NORMAL', authorName: 'Admin', date: '2026-08-01' } });
  console.log("Created Student A, Class A, Notice A in School A");

  const newDbB = await checkDb(schoolB.id);
  console.log(`School B DB AFTER School A inserts:`, newDbB);
  console.log(`Validation: School B still empty? -> ${newDbB.Students === 0 && newDbB.Notice === 0}`);

  // TEST 5 & 6
  console.log("\\n--- TEST 5 & 6: CROSS TENANT API ACCESS ---");
  const tokenA = generateToken(principalA);
  try {
    const resA = await fetch('http://127.0.0.1:3000/api/notices', { headers: { 'Authorization': `Bearer ${tokenA}`, 'Cookie': `edusphere_token=${tokenA}` } });
    const noticesForA = await resA.json();
    console.log(`Notices for A (Should see Notice A):`, noticesForA.notices?.length);

    const resBattack = await fetch('http://127.0.0.1:3000/api/notices?schoolId=' + schoolA.id, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${tokenB}`, 'Cookie': `edusphere_token=${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Hacked', content: 'Hack', schoolId: schoolA.id })
    });
    const attackResult = await resBattack.json();
    console.log(`Attack result B creating notice for A (Should create for B or fail):`, attackResult);
  } catch (e) {
    console.log("API not accessible:", e.message);
  }

  // Cleanup
  await prisma.studentProfile.deleteMany({ where: { admissionNo: 'A001' } });
  await prisma.user.deleteMany({ where: { email: { in: ['stu@a.com', 'principal@sch-a.com', 'principal@sch-b.com'] } } });
  await prisma.class.deleteMany({ where: { id: classA.id } });
  await prisma.notice.deleteMany({ where: { id: noticeA.id } });
  await prisma.school.deleteMany({ where: { id: { in: [schoolA.id, schoolB.id] } } });
  console.log("\\nCleanup done.");
  process.exit(0);
}
runTests();
