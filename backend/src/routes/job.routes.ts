import { Router } from 'express';
import { z } from 'zod';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import type { HireSaathiDb } from '../db/sqlite.js';
import { normalizeSkillList, type CareerIntelligenceService } from '../services/intelligence.service.js';

const createJobSchema = z.object({
  title: z.string().min(2).max(140),
  company: z.string().min(2).max(120),
  location: z.string().min(2).max(100),
  workMode: z.enum(['On-site', 'Hybrid', 'Remote']).default('On-site'),
  salaryRange: z.string().max(80).default(''),
  minExperience: z.number().min(0).max(30).default(0),
  skills: z.array(z.string().max(50)).min(1).max(20),
  description: z.string().min(5).max(3000),
  category: z.string().max(60).default('Custom'),
});

const updateJobSchema = createJobSchema.partial();

export function createJobRouter(db: HireSaathiDb, intelligence: CareerIntelligenceService): Router {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      const profile = db.getProfile();
      const settings = db.getSettings();
      const jobs = db.listJobs();
      const enriched = await Promise.all(
        jobs.map(async (job) => ({
          ...job,
          match: await intelligence.scoreJobMatch(profile, job, settings),
        }))
      );
      enriched.sort((a, b) => b.match.score - a.match.score);
      res.json({ success: true, data: enriched });
    })
  );

  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const parsed = createJobSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(parsed.error.issues[0]?.message || 'Invalid job details', 400);
      }

      const created = db.createJob({
        ...parsed.data,
        skills: normalizeSkillList(parsed.data.skills),
      });
      const match = await intelligence.scoreJobMatch(db.getProfile(), created, db.getSettings());
      res.status(201).json({ success: true, data: { ...created, match } });
    })
  );

  router.patch(
    '/:id',
    asyncHandler(async (req, res) => {
      const parsed = updateJobSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(parsed.error.issues[0]?.message || 'Invalid job update', 400);
      }
      const id = String(req.params.id);
      const updated = db.updateJob(id, {
        ...parsed.data,
        ...(parsed.data.skills ? { skills: normalizeSkillList(parsed.data.skills) } : {}),
      });
      if (!updated) {
        throw new AppError('Job not found', 404);
      }
      const match = await intelligence.scoreJobMatch(db.getProfile(), updated, db.getSettings());
      res.json({ success: true, data: { ...updated, match } });
    })
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      const id = String(req.params.id);
      const deleted = db.deleteJob(id);
      if (!deleted) {
        throw new AppError('Job not found', 404);
      }
      res.json({ success: true });
    })
  );

  router.post(
    '/:id/match',
    asyncHandler(async (req, res) => {
      const id = String(req.params.id);
      const job = db.getJob(id);
      if (!job) {
        throw new AppError('Job not found', 404);
      }
      const match = await intelligence.scoreJobMatch(db.getProfile(), job, db.getSettings());
      res.json({ success: true, data: match });
    })
  );

  router.post(
    '/:id/tailor-resume',
    asyncHandler(async (req, res) => {
      const id = String(req.params.id);
      const job = db.getJob(id);
      if (!job) {
        throw new AppError('Job not found', 404);
      }
      const result = await intelligence.tailorResume(db.getProfile(), job, db.getSettings());
      res.json({ success: true, data: result });
    })
  );

  return router;
}
