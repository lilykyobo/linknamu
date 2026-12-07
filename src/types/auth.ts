export interface User {
  githubId: number
  username: string
  avatarUrl: string
  createdAt: string
}

export interface SessionPayload {
  githubId: number
  username: string
  avatarUrl: string
}
