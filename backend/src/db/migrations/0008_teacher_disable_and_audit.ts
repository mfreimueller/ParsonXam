import type { Migration } from './index.js';

// disabled_at: a disabled teacher cannot sign in and all their sessions stop working.
// auth_events: who signed in / out and when; teacher_id is kept NULL-able so rows survive
// teacher deletion and failed attempts for unknown addresses can be recorded without the email.
export const MIGRATION_0008_TEACHER_DISABLE_AND_AUDIT: Migration = {
  version: 8,
  name: 'teacher_disable_and_audit',
  statements: [
    `ALTER TABLE teachers ADD COLUMN disabled_at DATETIME NULL AFTER created_at`,
    `CREATE TABLE auth_events (
      id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      teacher_id INT UNSIGNED NULL,
      event      VARCHAR(40) NOT NULL,
      ip         VARCHAR(64) NULL,
      created_at DATETIME NOT NULL,
      KEY idx_auth_events_created (created_at),
      CONSTRAINT fk_auth_events_teacher FOREIGN KEY (teacher_id) REFERENCES teachers (id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
};
