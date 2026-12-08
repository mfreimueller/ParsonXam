import type { SQLInstance } from '../db/sql.js';
import { generateToken } from './token.js';
import { hashToken } from './hash.js';

export const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

// Sign-in itself lives in src/auth/; this is only the session the core hands out afterwards.
export async function createSession(db: SQLInstance, teacherId: number) {
  const token = generateToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_MS);
  await db`
    INSERT INTO teacher_sessions (teacher_id, token_hash, expires_at, created_at)
    VALUES (${teacherId}, ${hashToken(token)}, ${expiresAt}, ${now})
  `;
  return { token, expiresAt };
}

export async function deleteSession(db: SQLInstance, token: string): Promise<void> {
  await db`DELETE FROM teacher_sessions WHERE token_hash = ${hashToken(token)}`;
}
