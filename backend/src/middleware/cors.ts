import { cors } from 'hono/cors';
import { config } from '../config.js';

export const corsMiddleware = cors({
  origin: (origin) => (config().allowedOrigins.includes(origin) ? origin : null),
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Authorization', 'Content-Type'],
  // Lets a teacher app on another origin send its cookie; origins stay allow-listed.
  credentials: true,
  exposeHeaders: ['Content-Disposition'],
  maxAge: 600,
});
