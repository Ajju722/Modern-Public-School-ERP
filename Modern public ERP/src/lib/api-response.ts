import { NextResponse } from 'next/server';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function apiSuccess<T>(data: T, message: string = 'Success', pagination?: PaginationMeta, meta?: Record<string, any>) {
  return NextResponse.json({
    success: true,
    message,
    data,
    ...(pagination && { pagination }),
    ...(meta && { meta })
  });
}

export function apiError(message: string, errors?: any, status: number = 400) {
  return NextResponse.json({
    success: false,
    message,
    ...(errors && { errors })
  }, { status });
}
