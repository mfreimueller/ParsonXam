import { getDb } from '../db/connection.js';
import { runMigrations } from '../db/migrate.js';
import { disableTeacher } from '../lib/teachers.js';

const [email] = process.argv.slice(2);
if (!email || !email.includes('@')) {
  console.error('Usage: disable_teacher <email>');
  process.exit(1);
}

const db = getDb();
await runMigrations(db);
const { found, teacher } = await disableTeacher(db, email);
console.log(found ? `Disabled teacher #${teacher!.id} ${teacher!.email}; their sessions were ended` : `No teacher with email ${email}`);
await db.close();
if (!found) process.exit(1);
