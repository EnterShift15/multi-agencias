import { randomUUID } from 'crypto';
import Session from '@/models/Session';
import { connectDB } from '../db';

export async function createSession(userId: string, refreshToken: string): Promise<string> {
  await connectDB();

  const familyId = randomUUID();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await Session.create({
    userId,
    refreshToken,
    familyId,
    expiresAt,
  });

  return familyId;
}

export async function rotateRefreshToken(
  oldRefreshToken: string,
  newRefreshToken: string,
  familyId: string
): Promise<void> {
  await connectDB();

  const session = await Session.findOne({ refreshToken: oldRefreshToken, familyId });

  if (!session) {
    await Session.deleteMany({ familyId });
    throw new Error('Session not found or token reuse detected');
  }

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  session.refreshToken = newRefreshToken;
  session.expiresAt = expiresAt;
  await session.save();
}

export async function validateSession(refreshToken: string, familyId: string): Promise<string> {
  await connectDB();

  const session = await Session.findOne({ refreshToken, familyId });

  if (!session) {
    await Session.deleteMany({ familyId });
    throw new Error('Invalid session or token reuse detected');
  }

  if (session.expiresAt < new Date()) {
    await session.deleteOne();
    throw new Error('Session expired');
  }

  return session.userId.toString();
}

export async function deleteSession(refreshToken: string): Promise<void> {
  await connectDB();
  await Session.deleteOne({ refreshToken });
}

export async function deleteAllUserSessions(userId: string): Promise<void> {
  await connectDB();
  await Session.deleteMany({ userId });
}
