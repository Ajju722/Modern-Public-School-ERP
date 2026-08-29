import { PrismaClient } from '@prisma/client';
import * as jose from 'jose';

const prisma = new PrismaClient();
const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret');

async function createToken(payload: any) {
  return await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('2h')
    .sign(secret);
}

async function runTests() {
  console.log('--- STARTING HOMEWORK SECURITY TESTS ---');
  
  // 1. Setup Test Tenants and Users
  const schoolA = await prisma.school.create({ data: { name: 'Test School A', code: 'TSA' } });
  const schoolB = await prisma.school.create({ data: { name: 'Test School B', code: 'TSB' } });
  
  const teacherAUser = await prisma.user.create({ data: { schoolId: schoolA.id, email: 'ta@tsa.com', password: '123', name: 'Teacher A', role: 'TEACHER' }});
  const teacherAProfile = await prisma.teacherProfile.create({ data: { userId: teacherAUser.id, employeeId: 'EMP_TA', qualification: 'BEd', designation: 'TGT', department: 'Maths', joinDate: '2020', salary: 50000 }});
  
  const teacherBUser = await prisma.user.create({ data: { schoolId: schoolA.id, email: 'tb@tsa.com', password: '123', name: 'Teacher B', role: 'TEACHER' }});
  const teacherBProfile = await prisma.teacherProfile.create({ data: { userId: teacherBUser.id, employeeId: 'EMP_TB', qualification: 'BEd', designation: 'TGT', department: 'Science', joinDate: '2020', salary: 50000 }});
  
  const studentUser = await prisma.user.create({ data: { schoolId: schoolA.id, email: 'stu@tsa.com', password: '123', name: 'Student A', role: 'STUDENT' }});
  const classA = await prisma.class.create({ data: { schoolId: schoolA.id, name: 'Class 10', grade: 10, section: 'A' } });
  const subjectA = await prisma.subject.create({ data: { classId: classA.id, name: 'Maths', code: 'MTH' } });
  
  // Setup JWTs
  const teacherAToken = await createToken({ id: teacherAUser.id, schoolId: schoolA.id, role: 'TEACHER' });
  const teacherBToken = await createToken({ id: teacherBUser.id, schoolId: schoolA.id, role: 'TEACHER' });
  const studentToken = await createToken({ id: studentUser.id, schoolId: schoolA.id, role: 'STUDENT' });
  const teacherSchoolBToken = await createToken({ id: teacherBUser.id, schoolId: schoolB.id, role: 'TEACHER' }); // Attacker from School B

  let hwId = '';

  // TEST 1: Teacher A creates homework (Should Succeed)
  console.log('TEST 1: Teacher A creating homework...');
  const res1 = await fetch('http://localhost:3000/api/homework', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': `edusphere_token=${teacherAToken}` },
    body: JSON.stringify({
      title: 'Maths Assignment', description: 'Solve Ex 1.1', classId: classA.id, subjectId: subjectA.id,
      publishDate: '2026-08-01', dueDate: '2026-08-05'
    })
  });
  const body1 = await res1.json();
  if (body1.success) {
    console.log('✅ Pass. HW ID:', body1.data.id);
    hwId = body1.data.id;
  } else {
    console.log('❌ Fail.', body1);
  }

  // TEST 2: Student creating homework (Should Fail)
  console.log('TEST 2: Student creating homework...');
  const res2 = await fetch('http://localhost:3000/api/homework', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': `edusphere_token=${studentToken}` },
    body: JSON.stringify({ title: 'Hacked', description: 'Hacked', classId: classA.id, subjectId: subjectA.id, publishDate: '2026', dueDate: '2026' })
  });
  if (res2.status === 403) console.log('✅ Pass. Blocked with 403.');
  else console.log('❌ Fail. Status:', res2.status);

  // TEST 3: Teacher B edits Teacher A's homework (Should Fail)
  console.log('TEST 3: Teacher B edits Teacher A homework...');
  const res3 = await fetch(`http://localhost:3000/api/homework/${hwId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Cookie': `edusphere_token=${teacherBToken}` },
    body: JSON.stringify({ title: 'Hacked' })
  });
  if (res3.status === 403) console.log('✅ Pass. Blocked with 403.');
  else console.log('❌ Fail. Status:', res3.status);

  // TEST 4: Cross-Tenant Attack (Teacher from School B edits School A HW)
  console.log('TEST 4: Cross-tenant attack (School B editing School A HW)...');
  const res4 = await fetch(`http://localhost:3000/api/homework/${hwId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Cookie': `edusphere_token=${teacherSchoolBToken}` },
    body: JSON.stringify({ title: 'Hacked Tenant', schoolId: schoolB.id })
  });
  if (res4.status === 403) console.log('✅ Pass. Blocked with 403.');
  else console.log('❌ Fail. Status:', res4.status);

  // Cleanup
  console.log('--- CLEANUP ---');
  await prisma.school.delete({ where: { id: schoolA.id } });
  await prisma.school.delete({ where: { id: schoolB.id } });
  console.log('Cleanup complete.');
}

runTests().catch(console.error).finally(() => prisma.$disconnect());
