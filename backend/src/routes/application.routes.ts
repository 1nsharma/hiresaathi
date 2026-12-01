import { Router } from 'express';
import { z } from 'zod';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import type { HireSaathiDb } from '../db/sqlite.js';

const statusEnum = z.enum(['saved', 'applied', 'interview', 'offer', 'archived']);

const createApplicationSchema = z.object({
  jobId: z.string().min(1),
  status: statusEnum.default('saved'),
  notes: z.string().max(2000).optional(),
  tailoredSummary: z.string().max(2000).optional(),
  tailoredBullets: z.array(z.string().max(400)).max(8).optional(),
  recruiterNote: z.string().max(2000).optional(),
});

const updateApplicationSchema = z.object({
  status: statusEnum.optional(),
  notes: z.string().max(2000).optional(),
  tailoredSummary: z.string().max(2000).optional(),
  tailoredBullets: z.array(z.string().max(400)).max(8).optional(),
  recruiterNote: z.string().max(2000).optional(),
});

export function createApplicationRouter(db: HireSaathiDb): Router {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      res.json({ success: true, data: db.listApplications() });
    })
  );

  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const parsed = createApplicationSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(parsed.error.issues[0]?.message || 'Invalid application data', 400);
      }

      const job = db.getJob(parsed.data.jobId);
      if (!job) {
        throw new AppError('Job not found', 404);
      }

      const record = db.upsertApplication(parsed.data);
      res.status(201).json({ success: true, data: record });
    })
  );

  router.patch(
    '/:id',
    asyncHandler(async (req, res) => {
      const parsed = updateApplicationSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(parsed.error.issues[0]?.message || 'Invalid application update', 400);
      }

      const id = String(req.params.id);
      const updated = db.updateApplication(id, parsed.data);
      if (!updated) {
        throw new AppError('Application not found', 404);
      }
      res.json({ success: true, data: updated });
    })
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      const id = String(req.params.id);
      const deleted = db.deleteApplication(id);
      if (!deleted) {
        throw new AppError('Application not found', 404);
      }
      res.json({ success: true });
    })
  );

  return router;
}
