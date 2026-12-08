process.env.TZ = 'UTC';

import { serve } from '@hono/node-server';
import { app } from './app.js';
import { config } from './config.js';
import { getDb } from './db/connection.js';
import { runMigrations } from './db/migrate.js';
import { providers } from './auth/registry.js';
import { startSweeper } from './lib/sweeper.js';

providers(); // fail fast on a bad AUTH_PROVIDERS before serving
await runMigrations(getDb());
const { port } = config();
serve({ fetch: app.fetch, port });
startSweeper();
console.log(`parsonxam-backend listening on :${port}`);
