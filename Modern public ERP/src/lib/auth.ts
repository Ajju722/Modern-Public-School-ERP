import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'edusphere_super_secret_jwt_key_2026_modern_public_school';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export interface UserSessionPayload {
  id: string;
  email: string;
  name: string;
  role: string;
  schoolId?: string;
}

export async function signToken(payload: UserSessionPayload): Promise<string> {
  return await new SignJWT(payload as any)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secretKey);
}

export async function verifyToken(token: string): Promise<UserSessionPayload | null> {
  try {
    if (!token) return null;
    const { payload } = await jwtVerify(token, secretKey);
    
    if (!payload.id || !payload.role) {
      return null;
    }
    
    return payload as unknown as UserSessionPayload;
  } catch (error) {
    return null;
  }
}

import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export async function verifyAuth(request: NextRequest): Promise<UserSessionPayload | null> {
  const token = request.cookies.get('edusphere_token')?.value || cookies().get('edusphere_token')?.value;
  if (!token) return null;
  return await verifyToken(token);
}
