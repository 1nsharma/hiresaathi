import { Router } from 'express';
import { z } from 'zod';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import type { HireSaathiDb } from '../db/sqlite.js';
import type { CareerIntelligenceService } from '../services/intelligence.service.js';

const generateSchema = z.object({
  jobId: z.string().optional(),
  roleTitle: z.string().min(2).max(140).optional(),
  company: z.string().max(120).optional(),
  skills: z.array(z.string().max(50)).max(20).optional(),
});

const updateSessionSchema = z.object({
  practiceNotes: z.string().max(4000).optional(),
  confidence: z.number().min(1).max(5).optional(),
});

export function createInterviewRouter(
  db: HireSaathiDb,
  intelligence: CareerIntelligenceService
): Router {
  const router = Router();

  router.get(
    '/sessions',
    asyncHandler(async (_req, res) => {
      res.json({ success: true, data: db.listInterviewSessions() });
    })
  );

  router.post(
    '/generate',
    asyncHandler(async (req, res) => {
      const parsed = generateSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(parsed.error.issues[0]?.message || 'Invalid interview request', 400);
      }

      const job = parsed.data.jobId ? db.getJob(parsed.data.jobId) : null;
      if (parsed.data.jobId && !job) {
        throw new AppError('Selected job not found', 404);
      }

      const profile = db.getProfile();
      const settings = db.getSettings();
      const roleTitle = parsed.data.roleTitle || job?.title || profile.headline || 'General Job Role';
      const company = parsed.data.company ?? job?.company ?? '';
      const skills = parsed.data.skills?.length
        ? parsed.data.skills
        : job?.skills?.length
          ? job.skills
          : profile.skills;

      const generated = await intelligence.generateInterview(
        profile,
        roleTitle,
        company,
        skills,
        settings
      );

      const session = db.createInterviewSession({
        jobId: job?.id ?? null,
        roleTitle,
        company,
        questions: generated.questions,
        engineUsed: generated.engineUsed,
      });

      res.status(201).json({ success: true, data: session });
    })
  );

  router.patch(
    '/sessions/:id',
    asyncHandler(async (req, res) => {
      const parsed = updateSessionSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(parsed.error.issues[0]?.message || 'Invalid session update', 400);
      }

      const id = String(req.params.id);
      const updated = db.updateInterviewSession(id, parsed.data);
      if (!updated) {
        throw new AppError('Interview session not found', 404);
      }
      res.json({ success: true, data: updated });
    })
  );

  router.delete(
    '/sessions/:id',
    asyncHandler(async (req, res) => {
      const id = String(req.params.id);
      const deleted = db.deleteInterviewSession(id);
      if (!deleted) {
        throw new AppError('Interview session not found', 404);
      }
      res.json({ success: true });
    })
  );

  return router;
}
