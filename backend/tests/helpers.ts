import { afterAll, beforeAll } from 'vitest';
import { createTestDb, dropTestDb, setDb, resetDb, type TestDb } from '../src/db/connection.js';

// Gives the test file its own migrated database and points the app at it.
export function useTestDb(): { current: () => TestDb } {
  let testDb: TestDb;
  beforeAll(async () => {
    testDb = await createTestDb();
    setDb(testDb.db);
  });
  afterAll(async () => {
    resetDb();
    await dropTestDb(testDb);
  });
  return { current: () => testDb };
}

import { app } from '../src/app.js';
import type { SQLInstance } from '../src/db/sql.js';
import { createSession } from '../src/lib/teacher_auth.js';
import { addTeacher } from '../src/lib/teachers.js';
import { config } from '../src/config.js';
import { sessionCookieName } from '../src/auth/cookies.js';

export interface TestTeacher {
  id: number;
  email: string;
  call: (method: string, path: string, body?: unknown) => Promise<Response>;
}

// What the teacher app's browser sends: the session cookie and its own origin.
export const teacherOrigin = () => new URL(config().publicTeacherUrl).origin;
export const sessionCookie = (token: string) => `${sessionCookieName()}=${token}`;

// The session token out of a Set-Cookie header, or null when the cookie was cleared.
export function tokenFromSetCookie(res: Response): string | null {
  const line = res.headers.getSetCookie().find((c) => c.startsWith(`${sessionCookieName()}=`));
  return line?.split(';')[0]!.slice(sessionCookieName().length + 1) || null;
}

// A signed-in teacher whose requests go straight to the app.
export async function signedInTeacher(db: SQLInstance, email: string, name: string): Promise<TestTeacher> {
  const { teacher } = await addTeacher(db, email, name);
  const { token } = await createSession(db, teacher.id);
  return {
    id: teacher.id,
    email: teacher.email,
    call: async (method, path, body) =>
      app.request(path, {
        method,
        headers: {
          Cookie: sessionCookie(token),
          Origin: teacherOrigin(),
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
  };
}
