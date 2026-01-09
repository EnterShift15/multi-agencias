import { NextRequest } from 'next/server';
import { verifyAccessToken } from './jwt';
import User from '@/models/User';
import { connectDB } from '../db';

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    _id: string;
    email: string;
    role: string;
    agencyId?: string;
  };
}

export async function authenticateRequest(request: NextRequest) {
  const accessToken = request.cookies.get('accessToken')?.value;

  if (!accessToken) {
    throw new Error('No access token provided');
  }

  const payload = verifyAccessToken(accessToken);

  await connectDB();
  const user = await User.findById(payload.userId).select('-password').lean();

  if (!user) {
    throw new Error('User not found');
  }

  return {
    _id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
    agencyId: user.agencyId?.toString(),
  };
}

export function requireRole(allowedRoles: string[]) {
  return (user: { role: string }) => {
    if (!allowedRoles.includes(user.role)) {
      throw new Error('Insufficient permissions');
    }
  };
}
