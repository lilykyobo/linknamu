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

  await db.collection('users').updateOne(
    { githubId },
    {
      $set: { username, avatarUrl },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  )

  const doc = await db.collection('users').findOne({ githubId })
  return {
    githubId: doc!.githubId as number,
    username: doc!.username as string,
    avatarUrl: doc!.avatarUrl as string,
    createdAt: doc!.createdAt as string,
  }
}
