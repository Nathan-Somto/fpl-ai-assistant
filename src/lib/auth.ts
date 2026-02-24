import { auth } from '@clerk/nextjs/server';

export async function getAuthUserId() {
  const { userId } = await auth();
  return userId;
}

export async function requireAuth() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error('User must be authenticated');
  }
  return userId;
}