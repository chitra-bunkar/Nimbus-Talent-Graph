import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { migrate } from './db/migrate.js';
import { aiStatus } from './services/extractor.ai.js';
import { ApiError } from './lib/http.js';

import employeesRouter from './routes/employees.js';
import skillsRouter from './routes/skills.js';
import extractRouter from './routes/extract.js';
import projectsRouter from './routes/projects.js';
import assignmentsRouter from './routes/assignments.js';
import dashboardRouter from './routes/dashboard.js';
import metricsRouter from './routes/metrics.js';
import metaRouter from './routes/meta.js';
import learningRouter from './routes/learning.js';
import analyticsRouter from './routes/analytics.js';

const here = path.dirname(fileURLToPath(import.meta.url));

// Self-healing boot: create tables, and seed if the database is empty.
// On a host with an ephemeral disk (free tiers / serverless) this re-seeds
// itself so the demo never 404s.
migrate({ seedIfEmpty: true });

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) =>
  res.json({ ok: true, service: 'nimbus-talent-api', ai: aiStatus(), time: new Date().toISOString() })
);

app.use('/api/employees', employeesRouter);
app.use('/api/skills', skillsRouter);
app.use('/api/extract', extractRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/assignments', assignmentsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/metrics', metricsRouter);
app.use('/api/meta', metaRouter);
app.use('/api/learning', learningRouter);
app.use('/api/analytics', analyticsRouter);

// Serve the built React app when the API runs as a long-lived process
// (local `npm start` or a single-service host). On Vercel the CDN serves it.
const clientDist = path.resolve(here, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use('/api', (req, res) => res.status(404).json({ error: `Unknown endpoint ${req.method} ${req.originalUrl}` }));

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }
  if (err?.code === 'SQLITE_CONSTRAINT_UNIQUE' || /UNIQUE constraint failed/.test(err?.message ?? '')) {
    return res.status(400).json({ error: 'That value already exists (duplicate).', details: err.message });
  }
  console.error('[api error]', err);
  res.status(500).json({ error: 'Something went wrong on the server.', details: err?.message });
});

export default app;
