import { createRequire } from 'node:module';
import type { DatabaseSync as DatabaseSyncType } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');
import type {
  ApplicationRecord,
  ApplicationStatus,
  EngineType,
  InterviewQuestion,
  InterviewSession,
  Job,
  Profile,
  Settings,
  WorkMode,
} from '../types/domain.js';

interface StarterJobSeed {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: WorkMode;
  salaryRange: string;
  minExperience: number;
  skills: string[];
  description: string;
  category: string;
}

const STARTER_JOBS: StarterJobSeed[] = [
  {
    id: 'job-finpay-frontend',
    title: 'Junior Frontend Developer (React)',
    company: 'FinPay India',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    salaryRange: '₹4.5 - 7 LPA',
    minExperience: 0,
    skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'Git'],
    description:
      'Build fast, mobile-friendly payment dashboards and merchant onboarding screens for small businesses across India.',
    category: 'Tech',
  },
  {
    id: 'job-quickkart-ops',
    title: 'Operations & MIS Executive',
    company: 'QuickKart Logistics',
    location: 'Gurugram',
    workMode: 'On-site',
    salaryRange: '₹3 - 4.8 LPA',
    minExperience: 1,
    skills: ['Excel', 'Operations', 'SQL', 'CRM', 'Communication'],
    description:
      'Track daily delivery SLAs, prepare hub performance sheets in Excel, and coordinate with city dispatch teams.',
    category: 'Operations',
  },
  {
    id: 'job-skillbridge-sales',
    title: 'Inside Sales & Student Counselor',
    company: 'SkillBridge EdTech',
    location: 'Noida',
    workMode: 'Hybrid',
    salaryRange: '₹3.5 - 5.5 LPA + Incentives',
    minExperience: 0,
    skills: ['Sales', 'CRM', 'Communication', 'Hindi', 'English'],
    description:
      'Guide working professionals and fresh graduates on career programs via warm inbound calls and follow-ups.',
    category: 'Sales',
  },
  {
    id: 'job-metromart-accounts',
    title: 'Accounts & Tally GST Executive',
    company: 'MetroMart Retail Pvt Ltd',
    location: 'Pune',
    workMode: 'On-site',
    salaryRange: '₹2.8 - 4.2 LPA',
    minExperience: 1,
    skills: ['Tally', 'GST', 'Excel', 'Accounting', 'Invoicing'],
    description:
      'Manage daily vendor billing, bank reconciliation, Tally Prime entries, and monthly GSTR-1/3B filing support.',
    category: 'Accounts',
  },
  {
    id: 'job-careconnect-support',
    title: 'Customer Support Specialist (EN & HI)',
    company: 'CareConnect Services',
    location: 'Hyderabad',
    workMode: 'Remote',
    salaryRange: '₹2.6 - 4 LPA',
    minExperience: 0,
    skills: ['Customer Support', 'CRM', 'Communication', 'Hindi', 'English'],
    description:
      'Help customers resolve order and wallet questions over chat and voice with empathy and clear next steps.',
    category: 'Support',
  },
  {
    id: 'job-bharatinsights-data',
    title: 'Python & SQL Data Analyst',
    company: 'BharatInsights Analytics',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    salaryRange: '₹5 - 8 LPA',
    minExperience: 1,
    skills: ['Python', 'SQL', 'Excel', 'Data Analysis', 'Power BI'],
    description:
      'Clean retail datasets, write SQL queries, and build weekly business scorecards for regional managers.',
    category: 'Data',
  },
  {
    id: 'job-deshcraft-marketing',
    title: 'Digital Marketing & Social Media Coordinator',
    company: 'DeshCraft D2C',
    location: 'Mumbai',
    workMode: 'On-site',
    salaryRange: '₹3.2 - 5 LPA',
    minExperience: 0,
    skills: ['Digital Marketing', 'Canva', 'Content Writing', 'SEO', 'Communication'],
    description:
      'Plan Instagram reels, festive product campaigns, and marketplace listings for homegrown artisan products.',
    category: 'Marketing',
  },
  {
    id: 'job-navatech-itsupport',
    title: 'IT Support & Office Systems Associate',
    company: 'NavaTech Solutions',
    location: 'Chennai',
    workMode: 'On-site',
    salaryRange: '₹3 - 4.5 LPA',
    minExperience: 0,
    skills: ['IT Support', 'Networking', 'Windows', 'Troubleshooting', 'Communication'],
    description:
      'Set up employee laptops, resolve Wi-Fi and email issues, and maintain office asset checklists.',
    category: 'IT Support',
  },
];

function safeParseJsonArray(raw: unknown): string[] {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export class HireSaathiDb {
  readonly db: DatabaseSyncType;

  constructor(dbPath: string, defaults?: { ollamaUrl?: string; ollamaModel?: string }) {
    if (dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.initSchema();
    this.seedDefaults(defaults);
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS profile (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        full_name TEXT NOT NULL DEFAULT '',
        headline TEXT NOT NULL DEFAULT '',
        city TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        experience_years REAL NOT NULL DEFAULT 0,
        skills_json TEXT NOT NULL DEFAULT '[]',
        summary TEXT NOT NULL DEFAULT '',
        education TEXT NOT NULL DEFAULT '',
        experience_text TEXT NOT NULL DEFAULT '',
        preferred_roles_json TEXT NOT NULL DEFAULT '[]',
        preferred_language TEXT NOT NULL DEFAULT 'en',
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        location TEXT NOT NULL,
        work_mode TEXT NOT NULL DEFAULT 'On-site',
        salary_range TEXT NOT NULL DEFAULT '',
        min_experience REAL NOT NULL DEFAULT 0,
        skills_json TEXT NOT NULL DEFAULT '[]',
        description TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'General',
        source TEXT NOT NULL DEFAULT 'starter',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS applications (
        id TEXT PRIMARY KEY,
        job_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'saved',
        notes TEXT NOT NULL DEFAULT '',
        tailored_summary TEXT NOT NULL DEFAULT '',
        tailored_bullets_json TEXT NOT NULL DEFAULT '[]',
        recruiter_note TEXT NOT NULL DEFAULT '',
        applied_at TEXT,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS interview_sessions (
        id TEXT PRIMARY KEY,
        job_id TEXT,
        role_title TEXT NOT NULL,
        company TEXT NOT NULL DEFAULT '',
        questions_json TEXT NOT NULL,
        practice_notes TEXT NOT NULL DEFAULT '',
        confidence INTEGER NOT NULL DEFAULT 3,
        engine_used TEXT NOT NULL DEFAULT 'offline-rule-engine',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        language TEXT NOT NULL DEFAULT 'en',
        use_local_slm INTEGER NOT NULL DEFAULT 1,
        ollama_url TEXT NOT NULL DEFAULT 'http://localhost:11434',
        ollama_model TEXT NOT NULL DEFAULT 'llama3.2:3b',
        updated_at TEXT NOT NULL
      );
    `);
  }

  private seedDefaults(defaults?: { ollamaUrl?: string; ollamaModel?: string }): void {
    const now = new Date().toISOString();

    const profileRow = this.db.prepare('SELECT id FROM profile WHERE id = 1').get();
    if (!profileRow) {
      this.db
        .prepare(
          `INSERT INTO profile (id, full_name, headline, city, phone, email, experience_years, skills_json, summary, education, experience_text, preferred_roles_json, preferred_language, updated_at)
           VALUES (1, '', '', '', '', '', 0, '[]', '', '', '', '[]', 'en', ?)`
        )
        .run(now);
    }

    const settingsRow = this.db.prepare('SELECT id FROM settings WHERE id = 1').get();
    if (!settingsRow) {
      this.db
        .prepare(
          `INSERT INTO settings (id, language, use_local_slm, ollama_url, ollama_model, updated_at)
           VALUES (1, 'en', 1, ?, ?, ?)`
        )
        .run(
          defaults?.ollamaUrl || 'http://localhost:11434',
          defaults?.ollamaModel || 'llama3.2:3b',
          now
        );
    }

    const countRow = this.db.prepare('SELECT COUNT(*) AS count FROM jobs').get() as { count: number };
    if (countRow.count === 0) {
      const insertJob = this.db.prepare(
        `INSERT INTO jobs (id, title, company, location, work_mode, salary_range, min_experience, skills_json, description, category, source, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'starter', ?)`
      );
      for (const job of STARTER_JOBS) {
        insertJob.run(
          job.id,
          job.title,
          job.company,
          job.location,
          job.workMode,
          job.salaryRange,
          job.minExperience,
          JSON.stringify(job.skills),
          job.description,
          job.category,
          now
        );
      }
    }
  }

  getProfile(): Profile {
    const row = this.db.prepare('SELECT * FROM profile WHERE id = 1').get() as Record<string, unknown>;
    return {
      fullName: String(row.full_name ?? ''),
      headline: String(row.headline ?? ''),
      city: String(row.city ?? ''),
      phone: String(row.phone ?? ''),
      email: String(row.email ?? ''),
      experienceYears: Number(row.experience_years ?? 0),
      skills: safeParseJsonArray(row.skills_json),
      summary: String(row.summary ?? ''),
      education: String(row.education ?? ''),
      experienceText: String(row.experience_text ?? ''),
      preferredRoles: safeParseJsonArray(row.preferred_roles_json),
      preferredLanguage: row.preferred_language === 'hinglish' ? 'hinglish' : 'en',
      updatedAt: String(row.updated_at ?? new Date().toISOString()),
    };
  }

  updateProfile(input: Partial<Omit<Profile, 'updatedAt'>>): Profile {
    const current = this.getProfile();
    const next: Profile = {
      ...current,
      ...input,
      skills: input.skills ?? current.skills,
      preferredRoles: input.preferredRoles ?? current.preferredRoles,
      updatedAt: new Date().toISOString(),
    };

    this.db
      .prepare(
        `UPDATE profile
         SET full_name = ?, headline = ?, city = ?, phone = ?, email = ?, experience_years = ?,
             skills_json = ?, summary = ?, education = ?, experience_text = ?,
             preferred_roles_json = ?, preferred_language = ?, updated_at = ?
         WHERE id = 1`
      )
      .run(
        next.fullName,
        next.headline,
        next.city,
        next.phone,
        next.email,
        next.experienceYears,
        JSON.stringify(next.skills),
        next.summary,
        next.education,
        next.experienceText,
        JSON.stringify(next.preferredRoles),
        next.preferredLanguage,
        next.updatedAt
      );

    return next;
  }

  private mapJobRow(row: Record<string, unknown>): Job {
    return {
      id: String(row.id),
      title: String(row.title),
      company: String(row.company),
      location: String(row.location),
      workMode: (row.work_mode as WorkMode) || 'On-site',
      salaryRange: String(row.salary_range ?? ''),
      minExperience: Number(row.min_experience ?? 0),
      skills: safeParseJsonArray(row.skills_json),
      description: String(row.description ?? ''),
      category: String(row.category ?? 'General'),
      source: row.source === 'custom' ? 'custom' : 'starter',
      createdAt: String(row.created_at),
    };
  }

  listJobs(): Job[] {
    const rows = this.db.prepare('SELECT * FROM jobs ORDER BY created_at DESC, rowid ASC').all() as Record<
      string,
      unknown
    >[];
    return rows.map((row) => this.mapJobRow(row));
  }

  getJob(id: string): Job | null {
    const row = this.db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    return row ? this.mapJobRow(row) : null;
  }

  createJob(input: Omit<Job, 'id' | 'createdAt' | 'source'>): Job {
    const id = `job-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO jobs (id, title, company, location, work_mode, salary_range, min_experience, skills_json, description, category, source, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'custom', ?)`
      )
      .run(
        id,
        input.title,
        input.company,
        input.location,
        input.workMode,
        input.salaryRange,
        input.minExperience,
        JSON.stringify(input.skills),
        input.description,
        input.category,
        createdAt
      );
    return { ...input, id, source: 'custom', createdAt };
  }

  updateJob(id: string, input: Partial<Omit<Job, 'id' | 'createdAt' | 'source'>>): Job | null {
    const existing = this.getJob(id);
    if (!existing) return null;

    const updated: Job = {
      ...existing,
      ...input,
      skills: input.skills ?? existing.skills,
    };

    this.db
      .prepare(
        `UPDATE jobs
         SET title = ?, company = ?, location = ?, work_mode = ?, salary_range = ?, min_experience = ?, skills_json = ?, description = ?, category = ?
         WHERE id = ?`
      )
      .run(
        updated.title,
        updated.company,
        updated.location,
        updated.workMode,
        updated.salaryRange,
        updated.minExperience,
        JSON.stringify(updated.skills),
        updated.description,
        updated.category,
        id
      );

    return updated;
  }

  deleteJob(id: string): boolean {
    const res = this.db.prepare('DELETE FROM jobs WHERE id = ?').run(id);
    this.db.prepare('DELETE FROM applications WHERE job_id = ?').run(id);
    return Number(res.changes) > 0;
  }

  private mapApplicationRow(row: Record<string, unknown>): ApplicationRecord {
    return {
      id: String(row.id),
      jobId: String(row.job_id),
      status: (row.status as ApplicationStatus) || 'saved',
      notes: String(row.notes ?? ''),
      tailoredSummary: String(row.tailored_summary ?? ''),
      tailoredBullets: safeParseJsonArray(row.tailored_bullets_json),
      recruiterNote: String(row.recruiter_note ?? ''),
      appliedAt: row.applied_at ? String(row.applied_at) : null,
      updatedAt: String(row.updated_at),
    };
  }

  listApplications(): ApplicationRecord[] {
    const rows = this.db.prepare('SELECT * FROM applications ORDER BY updated_at DESC').all() as Record<
      string,
      unknown
    >[];
    const jobsById = new Map(this.listJobs().map((j) => [j.id, j]));
    return rows.map((row) => {
      const app = this.mapApplicationRow(row);
      const job = jobsById.get(app.jobId);
      return job ? { ...app, job } : app;
    });
  }

  getApplication(id: string): ApplicationRecord | null {
    const row = this.db.prepare('SELECT * FROM applications WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!row) return null;
    const app = this.mapApplicationRow(row);
    const job = this.getJob(app.jobId);
    return job ? { ...app, job } : app;
  }

  getApplicationByJobId(jobId: string): ApplicationRecord | null {
    const row = this.db.prepare('SELECT * FROM applications WHERE job_id = ?').get(jobId) as
      | Record<string, unknown>
      | undefined;
    if (!row) return null;
    const app = this.mapApplicationRow(row);
    const job = this.getJob(app.jobId);
    return job ? { ...app, job } : app;
  }

  upsertApplication(input: {
    jobId: string;
    status?: ApplicationStatus;
    notes?: string;
    tailoredSummary?: string;
    tailoredBullets?: string[];
    recruiterNote?: string;
  }): ApplicationRecord {
    const existing = this.getApplicationByJobId(input.jobId);
    const now = new Date().toISOString();

    if (existing) {
      const nextStatus = input.status ?? existing.status;
      const appliedAt =
        existing.appliedAt ?? (nextStatus === 'applied' || nextStatus === 'interview' || nextStatus === 'offer' ? now : null);
      const next: ApplicationRecord = {
        ...existing,
        status: nextStatus,
        notes: input.notes ?? existing.notes,
        tailoredSummary: input.tailoredSummary ?? existing.tailoredSummary,
        tailoredBullets: input.tailoredBullets ?? existing.tailoredBullets,
        recruiterNote: input.recruiterNote ?? existing.recruiterNote,
        appliedAt,
        updatedAt: now,
      };
      this.db
        .prepare(
          `UPDATE applications
           SET status = ?, notes = ?, tailored_summary = ?, tailored_bullets_json = ?, recruiter_note = ?, applied_at = ?, updated_at = ?
           WHERE id = ?`
        )
        .run(
          next.status,
          next.notes,
          next.tailoredSummary,
          JSON.stringify(next.tailoredBullets),
          next.recruiterNote,
          next.appliedAt,
          next.updatedAt,
          existing.id
        );
      return next;
    }

    const id = `app-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const status = input.status ?? 'saved';
    const appliedAt = status === 'applied' || status === 'interview' || status === 'offer' ? now : null;
    this.db
      .prepare(
        `INSERT INTO applications (id, job_id, status, notes, tailored_summary, tailored_bullets_json, recruiter_note, applied_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        input.jobId,
        status,
        input.notes ?? '',
        input.tailoredSummary ?? '',
        JSON.stringify(input.tailoredBullets ?? []),
        input.recruiterNote ?? '',
        appliedAt,
        now
      );

    return this.getApplication(id)!;
  }

  updateApplication(
    id: string,
    input: Partial<{
      status: ApplicationStatus;
      notes: string;
      tailoredSummary: string;
      tailoredBullets: string[];
      recruiterNote: string;
    }>
  ): ApplicationRecord | null {
    const existing = this.getApplication(id);
    if (!existing) return null;

    const now = new Date().toISOString();
    const nextStatus = input.status ?? existing.status;
    const appliedAt =
      existing.appliedAt ??
      (nextStatus === 'applied' || nextStatus === 'interview' || nextStatus === 'offer' ? now : null);

    this.db
      .prepare(
        `UPDATE applications
         SET status = ?, notes = ?, tailored_summary = ?, tailored_bullets_json = ?, recruiter_note = ?, applied_at = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        nextStatus,
        input.notes ?? existing.notes,
        input.tailoredSummary ?? existing.tailoredSummary,
        JSON.stringify(input.tailoredBullets ?? existing.tailoredBullets),
        input.recruiterNote ?? existing.recruiterNote,
        appliedAt,
        now,
        id
      );

    return this.getApplication(id);
  }

  deleteApplication(id: string): boolean {
    const res = this.db.prepare('DELETE FROM applications WHERE id = ?').run(id);
    return Number(res.changes) > 0;
  }

  private mapInterviewRow(row: Record<string, unknown>): InterviewSession {
    let questions: InterviewQuestion[] = [];
    try {
      const parsed = JSON.parse(String(row.questions_json ?? '[]'));
      if (Array.isArray(parsed)) questions = parsed as InterviewQuestion[];
    } catch {
      questions = [];
    }
    return {
      id: String(row.id),
      jobId: row.job_id ? String(row.job_id) : null,
      roleTitle: String(row.role_title),
      company: String(row.company ?? ''),
      questions,
      practiceNotes: String(row.practice_notes ?? ''),
      confidence: Number(row.confidence ?? 3),
      engineUsed: row.engine_used === 'local-slm' ? 'local-slm' : 'offline-rule-engine',
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  listInterviewSessions(): InterviewSession[] {
    const rows = this.db
      .prepare('SELECT * FROM interview_sessions ORDER BY created_at DESC')
      .all() as Record<string, unknown>[];
    return rows.map((row) => this.mapInterviewRow(row));
  }

  createInterviewSession(input: {
    jobId: string | null;
    roleTitle: string;
    company: string;
    questions: InterviewQuestion[];
    engineUsed: EngineType;
  }): InterviewSession {
    const id = `int-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO interview_sessions (id, job_id, role_title, company, questions_json, practice_notes, confidence, engine_used, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, '', 3, ?, ?, ?)`
      )
      .run(
        id,
        input.jobId,
        input.roleTitle,
        input.company,
        JSON.stringify(input.questions),
        input.engineUsed,
        now,
        now
      );

    const row = this.db.prepare('SELECT * FROM interview_sessions WHERE id = ?').get(id) as Record<
      string,
      unknown
    >;
    return this.mapInterviewRow(row);
  }

  updateInterviewSession(
    id: string,
    input: Partial<{ practiceNotes: string; confidence: number }>
  ): InterviewSession | null {
    const existing = this.db.prepare('SELECT * FROM interview_sessions WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) return null;

    const current = this.mapInterviewRow(existing);
    const now = new Date().toISOString();
    const nextNotes = input.practiceNotes ?? current.practiceNotes;
    const nextConfidence =
      typeof input.confidence === 'number'
        ? Math.min(5, Math.max(1, Math.round(input.confidence)))
        : current.confidence;

    this.db
      .prepare(
        `UPDATE interview_sessions SET practice_notes = ?, confidence = ?, updated_at = ? WHERE id = ?`
      )
      .run(nextNotes, nextConfidence, now, id);

    const updated = this.db.prepare('SELECT * FROM interview_sessions WHERE id = ?').get(id) as Record<
      string,
      unknown
    >;
    return this.mapInterviewRow(updated);
  }

  deleteInterviewSession(id: string): boolean {
    const res = this.db.prepare('DELETE FROM interview_sessions WHERE id = ?').run(id);
    return Number(res.changes) > 0;
  }

  getSettings(): Settings {
    const row = this.db.prepare('SELECT * FROM settings WHERE id = 1').get() as Record<string, unknown>;
    return {
      language: row.language === 'hinglish' ? 'hinglish' : 'en',
      useLocalSlm: Boolean(row.use_local_slm),
      ollamaUrl: String(row.ollama_url ?? 'http://localhost:11434'),
      ollamaModel: String(row.ollama_model ?? 'llama3.2:3b'),
      updatedAt: String(row.updated_at),
    };
  }

  updateSettings(input: Partial<Omit<Settings, 'updatedAt'>>): Settings {
    const current = this.getSettings();
    const next: Settings = {
      language: input.language ?? current.language,
      useLocalSlm: input.useLocalSlm ?? current.useLocalSlm,
      ollamaUrl: (input.ollamaUrl ?? current.ollamaUrl).replace(/\/+$/, ''),
      ollamaModel: input.ollamaModel ?? current.ollamaModel,
      updatedAt: new Date().toISOString(),
    };

    this.db
      .prepare(
        `UPDATE settings SET language = ?, use_local_slm = ?, ollama_url = ?, ollama_model = ?, updated_at = ? WHERE id = 1`
      )
      .run(
        next.language,
        next.useLocalSlm ? 1 : 0,
        next.ollamaUrl,
        next.ollamaModel,
        next.updatedAt
      );

    return next;
  }

  exportAll(): {
    exportedAt: string;
    profile: Profile;
    jobs: Job[];
    applications: ApplicationRecord[];
    interviewSessions: InterviewSession[];
    settings: Settings;
  } {
    return {
      exportedAt: new Date().toISOString(),
      profile: this.getProfile(),
      jobs: this.listJobs(),
      applications: this.listApplications(),
      interviewSessions: this.listInterviewSessions(),
      settings: this.getSettings(),
    };
  }

  close(): void {
    this.db.close();
  }
}
