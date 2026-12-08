import type { SQLInstance } from '../db/sql.js';
import { AppError } from '../errors.js';
import { recordAuthEvent } from '../lib/audit.js';
import { addTeacher, normaliseEmail, type Teacher } from '../lib/teachers.js';
import type { ProvisioningPolicy, VerifiedIdentity } from './types.js';

type Row = Teacher & { disabledAt: Date | null };

const notRegistered = () =>
  new AppError(403, 'NOT_REGISTERED', 'This account is not registered as a teacher. Ask your administrator.');

// Maps a verified identity to a teacher, or refuses. This is the only place that decides who gets in.
export async function resolveTeacher(
  db: SQLInstance,
  identity: VerifiedIdentity,
  policy: ProvisioningPolicy,
  ip: string | null = null
): Promise<Teacher> {
  const teacher = await find(db, identity, policy);
  if (teacher.disabledAt) {
    await recordAuthEvent(db, 'login_failed', teacher.id, ip);
    throw new AppError(403, 'ACCOUNT_DISABLED', 'This account has been disabled.');
  }
  await db`
    UPDATE teacher_identities SET last_login_at = ${new Date()}
    WHERE provider = ${identity.provider} AND subject = ${identity.subject}
  `;
  return { id: teacher.id, email: teacher.email, displayName: teacher.displayName };
}

async function find(db: SQLInstance, identity: VerifiedIdentity, policy: ProvisioningPolicy): Promise<Row> {
  const known = await db<Row[]>`
    SELECT t.id, t.email, t.display_name AS displayName, t.disabled_at AS disabledAt
    FROM teacher_identities i JOIN teachers t ON t.id = i.teacher_id
    WHERE i.provider = ${identity.provider} AND i.subject = ${identity.subject}
  `;
  if (known[0]) return known[0];

  // Both paths below trust the email, so an address the provider did not verify never counts.
  const email = identity.emailVerified && identity.email ? normaliseEmail(identity.email) : null;
  if (!email) throw notRegistered();

  const byEmail = await db<Row[]>`
    SELECT id, email, display_name AS displayName, disabled_at AS disabledAt FROM teachers WHERE email = ${email}
  `;
  if (byEmail[0]) {
    await link(db, byEmail[0].id, identity);
    return byEmail[0];
  }

  if (policy.provisioning !== 'auto-create') throw notRegistered();
  const domain = email.slice(email.lastIndexOf('@') + 1);
  if (!policy.allowedEmailDomains.map((d) => d.toLowerCase()).includes(domain)) throw notRegistered();

  const { teacher } = await addTeacher(db, email, identity.displayName?.trim() || email.split('@')[0]!);
  await link(db, teacher.id, identity);
  return { ...teacher, disabledAt: null };
}

// INSERT IGNORE: a concurrent first login may have linked it already.
async function link(db: SQLInstance, teacherId: number, identity: VerifiedIdentity): Promise<void> {
  await db`
    INSERT IGNORE INTO teacher_identities (teacher_id, provider, subject, created_at)
    VALUES (${teacherId}, ${identity.provider}, ${identity.subject}, ${new Date()})
  `;
}
