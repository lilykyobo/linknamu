import clientPromise from '@/lib/mongodb'
import type { User } from '@/types/auth'

export async function upsertUser(
  githubId: number,
  username: string,
  avatarUrl: string,
): Promise<User> {
  const client = await clientPromise
  const db = client.db()
  const now = new Date().toISOString()

  const doc = await db.collection('users').findOneAndUpdate(
    { githubId },
    { $set: { username, avatarUrl }, $setOnInsert: { createdAt: now } },
    { upsert: true, returnDocument: 'after' },
  )
  return {
    githubId: doc!.githubId as number,
    username: doc!.username as string,
    avatarUrl: doc!.avatarUrl as string,
    createdAt: doc!.createdAt as string,
  }
}
