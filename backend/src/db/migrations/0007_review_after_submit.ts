import type { Migration } from './index.js';

// 1: a student sees the solutions as soon as they submit (ungraded practice). 0: only once the exam is over.
export const MIGRATION_0007_REVIEW_AFTER_SUBMIT: Migration = {
  version: 7,
  name: 'review_after_submit',
  statements: [`ALTER TABLE exams ADD COLUMN review_after_submit TINYINT(1) NOT NULL DEFAULT 0 AFTER puzzles_per_student`],
};
