import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import fs from 'node:fs';
import path from 'node:path';
import { env } from './config/env.js';
import { HireSaathiDb } from './db/sqlite.js';
import { CareerIntelligenceService } from './services/intelligence.service.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createHealthRouter } from './routes/health.routes.js';
import { createProfileRouter } from './routes/profile.routes.js';
import { createJobRouter } from './routes/job.routes.js';
import { createApplicationRouter } from './routes/application.routes.js';
import { createInterviewRouter } from './routes/interview.routes.js';
import { createSettingsRouter } from './routes/settings.routes.js';

export interface AppContext {
  app: Express;
  db: HireSaathiDb;
  intelligence: CareerIntelligenceService;
}

export function createApp(options?: {
  dbPath?: string;
  frontendDistPath?: string;
  enableLogging?: boolean;
}): AppContext {
  const dbPath = options?.dbPath ?? env.dbPath;
  const frontendDistPath = options?.frontendDistPath ?? env.frontendDistPath;
  const enableLogging = options?.enableLogging ?? env.nodeEnv !== 'test';

  const db = new HireSaathiDb(dbPath, {
    ollamaUrl: env.ollamaUrl,
    ollamaModel: env.ollamaModel,
  });
  const intelligence = new CareerIntelligenceService();

  const app = express();
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  if (enableLogging) {
    app.use(morgan('tiny'));
  }

  app.use('/api/health', createHealthRouter(db, intelligence));
  app.use('/api/profile', createProfileRouter(db, intelligence));
  app.use('/api/jobs', createJobRouter(db, intelligence));
  app.use('/api/applications', createApplicationRouter(db));
  app.use('/api/interview', createInterviewRouter(db, intelligence));
  app.use('/api', createSettingsRouter(db, intelligence));

  app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, error: { message: 'API route not found', statusCode: 404 } });
  });

  const indexHtmlPath = path.join(frontendDistPath, 'index.html');
  if (fs.existsSync(indexHtmlPath)) {
    app.use(express.static(frontendDistPath));
    app.get('*', (_req, res) => {
      res.sendFile(indexHtmlPath);
    });
  } else {
    app.get('/', (_req, res) => {
      res.json({
        success: true,
        name: 'HireSaathi Local Server',
        message: 'API is ready. Run frontend dev server or build dist/ for the UI.',
      });
    });
  }

  app.use(errorHandler);

  return { app, db, intelligence };
}
