import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { secureHeaders } from 'hono/secure-headers';
import { config } from './config.js';
import { AppError } from './errors.js';
import { corsMiddleware } from './middleware/cors.js';
import { health } from './routes/health.js';
import { classes } from './routes/classes.js';
import { classExams, exams } from './routes/exams.js';
import { examPuzzles, puzzles } from './routes/puzzles.js';
import { attempts, examResults } from './routes/results.js';
import { student } from './routes/student.js';
import { teacherAuthRoutes } from './routes/teacher_auth.js';

export const app = new Hono();

// The student SPA is a different origin and reads API responses, so CORP must not block it;
// CORS already decides who may read.
app.use('*', secureHeaders({ crossOriginResourcePolicy: 'cross-origin' }));
app.use('/api/*', corsMiddleware);
// Real payloads are a few hundred KB at most (puzzle import), so cap well above that.
app.use('/api/*', (c, next) =>
  bodyLimit({
    maxSize: config().maxBodyBytes, // read per request so tests can change it
    onError: (c) => c.json({ error: 'PAYLOAD_TOO_LARGE', message: 'The request body is too large.' }, 413),
  })(c, next)
);

app.route('/api/health', health);
app.route('/api/student', student);
app.route('/api/teacher', teacherAuthRoutes);
app.route('/api/teacher/classes', classes);
app.route('/api/teacher/classes', classExams);
app.route('/api/teacher/exams', exams);
app.route('/api/teacher/exams', examPuzzles);
app.route('/api/teacher/exams', examResults);
app.route('/api/teacher/attempts', attempts);
app.route('/api/teacher/puzzles', puzzles);

app.notFound((c) => c.json({ error: 'NOT_FOUND', message: 'No such route.' }, 404));

app.onError((err, c) => {
  if (err instanceof AppError) {
    return c.json({ error: err.code, message: err.message, ...err.extra }, err.status);
  }
  console.error(`${c.req.method} ${c.req.path}`, err);
  return c.json({ error: 'INTERNAL', message: 'Something went wrong.' }, 500);
});
