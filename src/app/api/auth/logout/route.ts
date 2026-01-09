import { NextRequest, NextResponse } from 'next/server';
import { deleteSession } from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('refreshToken')?.value;

    if (refreshToken) {
      await deleteSession(refreshToken);
    }

    const response = NextResponse.json(
      { message: 'Logged out successfully' },
      { status: 200 }
    );

    response.cookies.delete('accessToken');
    response.cookies.delete('refreshToken');

    return response;
  } catch (error) {
    console.error('Logout error:', error);

    const response = NextResponse.json(
      { message: 'Logged out' },
      { status: 200 }
    );

    response.cookies.delete('accessToken');
    response.cookies.delete('refreshToken');

    return response;
  }
}
