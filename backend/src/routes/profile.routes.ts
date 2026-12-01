import { Router } from 'express';
import { z } from 'zod';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import type { HireSaathiDb } from '../db/sqlite.js';
import { normalizeSkillList, type CareerIntelligenceService } from '../services/intelligence.service.js';

const profileUpdateSchema = z.object({
  fullName: z.string().max(120).optional(),
  headline: z.string().max(160).optional(),
  city: z.string().max(80).optional(),
  phone: z.string().max(30).optional(),
  email: z.string().max(120).optional(),
  experienceYears: z.number().min(0).max(50).optional(),
  skills: z.array(z.string().max(50)).max(50).optional(),
  summary: z.string().max(2000).optional(),
  education: z.string().max(500).optional(),
  experienceText: z.string().max(4000).optional(),
  preferredRoles: z.array(z.string().max(80)).max(15).optional(),
  preferredLanguage: z.enum(['en', 'hinglish']).optional(),
});

const parseTextSchema = z.object({
  text: z.string().min(10, 'Please paste at least a few lines from your resume.').max(20000),
  applyToProfile: z.boolean().optional(),
});

export function createProfileRouter(
  db: HireSaathiDb,
  intelligence: CareerIntelligenceService
): Router {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      res.json({ success: true, data: db.getProfile() });
    })
  );

  router.put(
    '/',
    asyncHandler(async (req, res) => {
      const parsed = profileUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(parsed.error.issues[0]?.message || 'Invalid profile data', 400);
      }

      const payload = {
        ...parsed.data,
        ...(parsed.data.skills ? { skills: normalizeSkillList(parsed.data.skills) } : {}),
      };
      const updated = db.updateProfile(payload);
      res.json({ success: true, data: updated });
    })
  );

  router.post(
    '/parse-text',
    asyncHandler(async (req, res) => {
      const parsed = parseTextSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(parsed.error.issues[0]?.message || 'Invalid resume text', 400);
      }

      const extracted = intelligence.offline.parseResumeText(parsed.data.text);
      if (parsed.data.applyToProfile) {
        const current = db.getProfile();
        const mergedSkills = normalizeSkillList([...current.skills, ...extracted.skills]);
        const updated = db.updateProfile({
          fullName: current.fullName || extracted.fullName || '',
          headline: current.headline || extracted.headline || '',
          email: current.email || extracted.email || '',
          phone: current.phone || extracted.phone || '',
          city: current.city || extracted.city || '',
          experienceYears:
            current.experienceYears > 0
              ? current.experienceYears
              : (extracted.experienceYears ?? current.experienceYears),
          skills: mergedSkills,
          summary: current.summary || extracted.summary || '',
        });
        res.json({ success: true, data: { extracted, profile: updated } });
        return;
      }

      res.json({ success: true, data: { extracted } });
    })
  );

  return router;
}
