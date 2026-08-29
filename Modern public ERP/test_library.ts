import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
import * as jose from 'jose';

async function generateToken(id: string, role: string, schoolId: string) {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'edusphere_super_secret_jwt_key_2026_modern_public_school');
  return await new jose.SignJWT({ id, role, schoolId })
    .setProtectedHeader({ alg: 'HS256' })
    .sign(secret);
}

async function runTests() {
  console.log('--- STARTING LIBRARY SECURITY & TENANT TESTS ---');

  // 1. Setup mock data
  const timestamp = Date.now();
  const schoolA = await prisma.school.create({ data: { name: 'School A Lib', code: `SA-LIB-${timestamp}` } });
  const schoolB = await prisma.school.create({ data: { name: 'School B Lib', code: `SB-LIB-${timestamp}` } });

  const adminA = await prisma.user.create({ data: { schoolId: schoolA.id, email: `adminA_${timestamp}@lib.com`, password: '123', name: 'Admin A', role: 'SUPER_ADMIN' } });
  const adminB = await prisma.user.create({ data: { schoolId: schoolB.id, email: `adminB_${timestamp}@lib.com`, password: '123', name: 'Admin B', role: 'SUPER_ADMIN' } });

  // 2. Mock fetch with JWT
  const mockFetch = async (path: string, method: string, token: string, body?: any) => {
    return fetch(`http://localhost:3000${path}`, {
      method,
      headers: { cookie: `edusphere_token=${token}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
  };

  const tokenA = await generateToken(adminA.id, adminA.role, adminA.schoolId);
  const tokenB = await generateToken(adminB.id, adminB.role, adminB.schoolId);

  // Test 1: Admin A creates a category
  console.log('\n[Test 1] Admin A creates category...');
  const resCatA = await mockFetch('/api/library/categories', 'POST', tokenA, { name: 'Science Fiction' });
  const catA = await resCatA.json();
  if (catA.success) console.log('✅ Admin A successfully created category');
  else console.error('❌ Failed', catA);

  // Test 2: Admin B tries to create a book using Admin A's category ID (Cross-tenant attack)
  console.log('\n[Test 2] Admin B attempts to use Admin A category to create a book...');
  const resBookB = await mockFetch('/api/library/books', 'POST', tokenB, {
    categoryId: catA.data.id,
    title: 'Hacked Book',
    isbn: '9999',
    author: 'Hacker',
    totalCopies: '1'
  });
  
  // This might actually succeed in the current naive implementation if we didn't check category.schoolId === user.schoolId
  // Wait, in my POST /api/library/books, did I check categoryId belongs to schoolId? 
  // Let's see the response
  const resultBookB = await resBookB.json();
  console.log(resultBookB);

  // Cleanup
  await prisma.user.deleteMany({ where: { email: { in: [`adminA_${timestamp}@lib.com`, `adminB_${timestamp}@lib.com`] } } });
  await prisma.bookCategory.deleteMany({ where: { schoolId: { in: [schoolA.id, schoolB.id] } } });
  await prisma.school.deleteMany({ where: { id: { in: [schoolA.id, schoolB.id] } } });
  
  console.log('\n--- TESTS COMPLETED ---');
}

runTests().catch(console.error);
