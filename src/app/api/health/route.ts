import { NextRequest, NextResponse } from 'next/server';
import { connectDB, getConnectionStatus } from '@/lib/db';
import { rateLimit } from '@/lib/rateLimit';

export async function GET(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';

  if (!rateLimit(`health:${ip}`, { windowMs: 60000, maxRequests: 30 })) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429 }
    );
  }

  try {
    await connectDB();
    const isConnected = getConnectionStatus();

    if (!isConnected) {
      return NextResponse.json(
        { status: 'error', db: 'disconnected', message: 'Database connection failed' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { status: 'ok', db: 'connected', timestamp: new Date().toISOString() },
      { status: 200 }
    );
  } catch (error) {
    console.error('Health check failed:', error);
    return NextResponse.json(
      { status: 'error', db: 'disconnected', message: 'Database connection failed' },
      { status: 500 }
    );
  }
}
