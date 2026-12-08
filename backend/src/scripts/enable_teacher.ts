import { getDb } from '../db/connection.js';
import { runMigrations } from '../db/migrate.js';
import { enableTeacher } from '../lib/teachers.js';

const [email] = process.argv.slice(2);
if (!email || !email.includes('@')) {
  console.error('Usage: enable_teacher <email>');
  process.exit(1);
}

const db = getDb();
await runMigrations(db);
const { found, teacher } = await enableTeacher(db, email);
console.log(found ? `Enabled teacher #${teacher!.id} ${teacher!.email}` : `No teacher with email ${email}`);
await db.close();
if (!found) process.exit(1);
