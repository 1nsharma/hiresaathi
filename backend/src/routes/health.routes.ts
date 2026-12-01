import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import type { HireSaathiDb } from '../db/sqlite.js';
import type { CareerIntelligenceService } from '../services/intelligence.service.js';

export function createHealthRouter(db: HireSaathiDb, intelligence: CareerIntelligenceService): Router {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      const settings = db.getSettings();
      const jobsCount = db.listJobs().length;
      const ollama = settings.useLocalSlm
        ? await intelligence.ollama.checkStatus(settings.ollamaUrl, settings.ollamaModel)
        : { reachable: false, models: [], configuredModelReady: false };

      res.json({
        success: true,
        status: 'ok',
        db: 'sqlite-ready',
        jobsCount,
        intelligence: {
          mode: ollama.reachable && ollama.configuredModelReady ? 'local-slm' : 'offline-rule-engine',
          offlineReady: true,
          ollamaReachable: ollama.reachable,
          ollamaModelReady: ollama.configuredModelReady,
          ollamaModel: settings.ollamaModel,
        },
        timestamp: new Date().toISOString(),
      });
    })
  );

  return router;
}
