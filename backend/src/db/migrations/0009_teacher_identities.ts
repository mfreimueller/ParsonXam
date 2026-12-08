import type { Migration } from './index.js';

// One row per way a teacher can sign in. (provider, subject) is how a login finds the teacher;
// email is only a means to link an identity the first time. utf8mb4_bin: subjects are case-sensitive.
export const MIGRATION_0009_TEACHER_IDENTITIES: Migration = {
  version: 9,
  name: 'teacher_identities',
  statements: [
    `CREATE TABLE teacher_identities (
      id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      teacher_id    INT UNSIGNED NOT NULL,
      provider      VARCHAR(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
      subject       VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
      created_at    DATETIME NOT NULL,
      last_login_at DATETIME NULL,
      UNIQUE KEY uq_identity (provider, subject),
      KEY idx_identity_teacher (teacher_id),
      CONSTRAINT fk_identity_teacher FOREIGN KEY (teacher_id) REFERENCES teachers (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `INSERT INTO teacher_identities (teacher_id, provider, subject, created_at)
     SELECT id, 'email', email, created_at FROM teachers`,
  ],
};
