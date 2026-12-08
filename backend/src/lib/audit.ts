import type { SQLInstance } from '../db/sql.js';

export type AuthEvent =
  | 'link_requested'
  | 'login_success'
  | 'login_failed'
  | 'logout'
  | 'teacher_disabled'
  | 'teacher_enabled';

// Never stores emails or tokens, only the teacher id. Auditing must not break signing in,
// so a failed write is logged and swallowed.
export async function recordAuthEvent(
  db: SQLInstance,
  event: AuthEvent,
  teacherId: number | null,
  ip: string | null = null
): Promise<void> {
  try {
    await db`
      INSERT INTO auth_events (teacher_id, event, ip, created_at)
      VALUES (${teacherId}, ${event}, ${ip?.slice(0, 64) ?? null}, ${new Date()})
    `;
  } catch (err) {
    console.error('audit write failed', event, err);
  }
}
