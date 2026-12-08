import { getDb } from '../db/connection.js';
import type { SQLInstance } from '../db/sql.js';
import { config } from '../config.js';
import { finaliseOverdue } from './finalise.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const PRUNE_EVERY_MS = 60 * 60 * 1000;

// Drops auth rows nobody needs any more. Expired tokens/sessions are kept for a day so a
// "link expired" answer still works for fresh links; the audit log follows the retention setting.
export async function pruneAuthData(db: SQLInstance, now = new Date()): Promise<{ tokens: number; sessions: number; events: number }> {
  const cutoff = new Date(now.getTime() - DAY_MS);
  const eventCutoff = new Date(now.getTime() - config().authLogRetentionDays * DAY_MS);
  const tokens = await db`DELETE FROM login_tokens WHERE expires_at < ${cutoff}`;
  const sessions = await db`DELETE FROM teacher_sessions WHERE expires_at < ${cutoff}`;
  const events = await db`DELETE FROM auth_events WHERE created_at < ${eventCutoff}`;
  return { tokens: tokens.affectedRows, sessions: sessions.affectedRows, events: events.affectedRows };
}

// Submits attempts whose time ran out even if the student's browser is long gone.
export function startSweeper(intervalMs = 30_000): () => void {
  let running = false;
  let lastPrune = 0;
  const timer = setInterval(async () => {
    if (running) return;
    running = true;
    try {
      const n = await finaliseOverdue(getDb(), new Date());
      if (n > 0) console.log(`sweeper: submitted ${n} timed-out attempt(s)`);
      if (Date.now() - lastPrune >= PRUNE_EVERY_MS) {
        lastPrune = Date.now();
        const p = await pruneAuthData(getDb());
        if (p.tokens + p.sessions + p.events > 0) {
          console.log(`sweeper: pruned ${p.tokens} link(s), ${p.sessions} session(s), ${p.events} audit row(s)`);
        }
      }
    } catch (err) {
      console.error('sweeper failed', err);
    } finally {
      running = false;
    }
  }, intervalMs);
  timer.unref();
  return () => clearInterval(timer);
}
