import { prisma } from './prisma';
import { cookies } from 'next/headers';
import { verifyToken } from './auth';

export interface AuditLogOptions {
  action: string;
  details: string;
  targetId?: string;
  schoolId?: string;
}

export async function logAuditAction(options: AuditLogOptions) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('edusphere_token')?.value;
    
    let userId = 'SYSTEM';
    let userName = 'SYSTEM';
    
    if (token) {
      const decoded = await verifyToken(token);
      if (decoded) {
        userId = decoded.id;
        userName = decoded.name || decoded.role;
      }
    }

    await prisma.auditLog.create({
      data: {
        userId,
        userName,
        action: options.action,
        details: options.details,
        ipAddress: '127.0.0.1', // Real IP needs request context in standard Next.js
      }
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}
