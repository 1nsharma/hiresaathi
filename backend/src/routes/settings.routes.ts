import { Router } from 'express';
import { z } from 'zod';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import type { HireSaathiDb } from '../db/sqlite.js';
import type { CareerIntelligenceService } from '../services/intelligence.service.js';

const settingsUpdateSchema = z.object({
  language: z.enum(['en', 'hinglish']).optional(),
  useLocalSlm: z.boolean().optional(),
  ollamaUrl: z.string().url().optional(),
  ollamaModel: z.string().min(1).max(100).optional(),
});

const testOllamaSchema = z.object({
  ollamaUrl: z.string().url().optional(),
  ollamaModel: z.string().min(1).max(100).optional(),
});

export function createSettingsRouter(
  db: HireSaathiDb,
  intelligence: CareerIntelligenceService
): Router {
  const router = Router();

  router.get(
    '/settings',
    asyncHandler(async (_req, res) => {
      res.json({ success: true, data: db.getSettings() });
    })
  );

  router.put(
    '/settings',
    asyncHandler(async (req, res) => {
      const parsed = settingsUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(parsed.error.issues[0]?.message || 'Invalid settings', 400);
      }
      const updated = db.updateSettings(parsed.data);
      res.json({ success: true, data: updated });
    })
  );

  router.post(
    '/settings/test-ollama',
    asyncHandler(async (req, res) => {
      const parsed = testOllamaSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        throw new AppError(parsed.error.issues[0]?.message || 'Invalid Ollama settings', 400);
      }
      const current = db.getSettings();
      const url = parsed.data.ollamaUrl || current.ollamaUrl;
      const model = parsed.data.ollamaModel || current.ollamaModel;
      const status = await intelligence.ollama.checkStatus(url, model);
      res.json({
        success: true,
        data: {
          ...status,
          ollamaUrl: url,
          ollamaModel: model,
        },
      });
    })
  );

  router.get(
    '/export',
    asyncHandler(async (_req, res) => {
      const payload = db.exportAll();
      res.setHeader('Content-Disposition', 'attachment; filename="hiresaathi-backup.json"');
      res.json(payload);
    })
  );

  return router;
}
