import type { SQLInstance } from '../db/sql.js';
import { recordAuthEvent } from './audit.js';

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export interface Teacher {
  id: number;
  email: string;
  displayName: string;
}

export async function addTeacher(
  db: SQLInstance,
  email: string,
  displayName: string
): Promise<{ created: boolean; teacher: Teacher }> {
  const key = normaliseEmail(email);
  const existing = await db<Teacher[]>`
    SELECT id, email, display_name AS displayName FROM teachers WHERE email = ${key}
  `;
  if (existing[0]) return { created: false, teacher: existing[0] };
  const res = await db`
    INSERT INTO teachers (email, display_name, created_at) VALUES (${key}, ${displayName.trim()}, ${new Date()})
  `;
  // Every teacher can sign in by email link; other providers are linked on first login.
  await db`
    INSERT INTO teacher_identities (teacher_id, provider, subject, created_at)
    VALUES (${res.lastInsertRowid}, 'email', ${key}, ${new Date()})
  `;
  return { created: true, teacher: { id: res.lastInsertRowid, email: key, displayName: displayName.trim() } };
}

// Disabling also ends every open session; the sign-in flow and teacherAuth refuse the teacher from then on.
export async function disableTeacher(db: SQLInstance, email: string): Promise<{ found: boolean; teacher?: Teacher }> {
  const rows = await db<Teacher[]>`
    SELECT id, email, display_name AS displayName FROM teachers WHERE email = ${normaliseEmail(email)}
  `;
  const teacher = rows[0];
  if (!teacher) return { found: false };
  await db`UPDATE teachers SET disabled_at = COALESCE(disabled_at, ${new Date()}) WHERE id = ${teacher.id}`;
  await db`DELETE FROM teacher_sessions WHERE teacher_id = ${teacher.id}`;
  await db`DELETE FROM login_tokens WHERE teacher_id = ${teacher.id} AND used_at IS NULL`;
  await recordAuthEvent(db, 'teacher_disabled', teacher.id);
  return { found: true, teacher };
}

export async function enableTeacher(db: SQLInstance, email: string): Promise<{ found: boolean; teacher?: Teacher }> {
  const rows = await db<Teacher[]>`
    SELECT id, email, display_name AS displayName FROM teachers WHERE email = ${normaliseEmail(email)}
  `;
  const teacher = rows[0];
  if (!teacher) return { found: false };
  await db`UPDATE teachers SET disabled_at = NULL WHERE id = ${teacher.id}`;
  await recordAuthEvent(db, 'teacher_enabled', teacher.id);
  return { found: true, teacher };
}
