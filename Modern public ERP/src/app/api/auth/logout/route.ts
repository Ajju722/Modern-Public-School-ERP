import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  const response = NextResponse.json({ message: 'Logged out successfully' });
  
  // Clear the httpOnly cookie securely
  response.cookies.delete('edusphere_token');
  
  return response;
}
