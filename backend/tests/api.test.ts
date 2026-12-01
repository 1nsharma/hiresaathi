import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, type AppContext } from '../src/app.js';

describe('HireSaathi Local API Integration', () => {
  let ctx: AppContext;

  beforeEach(() => {
    ctx = createApp({ dbPath: ':memory:', enableLogging: false });
  });

  afterEach(() => {
    ctx.db.close();
  });

  it('returns health status and seeds 8 realistic starter jobs', async () => {
    const health = await request(ctx.app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');
    expect(health.body.jobsCount).toBe(8);
    expect(health.body.intelligence.offlineReady).toBe(true);

    const jobsRes = await request(ctx.app).get('/api/jobs');
    expect(jobsRes.status).toBe(200);
    expect(jobsRes.body.data).toHaveLength(8);
  });

  it('persists profile updates, resume parsing, custom jobs, tailoring, applications, and interview prep', async () => {
    // 1. Parse resume text & apply to profile
    const parseRes = await request(ctx.app)
      .post('/api/profile/parse-text')
      .send({
        text: 'Rohan Mehta\nTally & GST Executive\nPune | 9822001122 | rohan@example.com\n2 years experience in Tally Prime, GST filing, Excel, Invoicing.',
        applyToProfile: true,
      });
    expect(parseRes.status).toBe(200);
    expect(parseRes.body.data.profile.city).toBe('Pune');
    expect(parseRes.body.data.profile.skills).toEqual(
      expect.arrayContaining(['Tally', 'GST', 'Excel', 'Invoicing'])
    );

    // 2. Update profile explicitly
    const putProfile = await request(ctx.app)
      .put('/api/profile')
      .send({ fullName: 'Rohan Mehta', experienceYears: 2.5 });
    expect(putProfile.status).toBe(200);
    expect(putProfile.body.data.experienceYears).toBe(2.5);

    // 3. Create custom job and verify match score
    const createJob = await request(ctx.app)
      .post('/api/jobs')
      .send({
        title: 'Senior Accounts & GST Associate',
        company: 'Sahyadri Traders',
        location: 'Pune',
        workMode: 'On-site',
        salaryRange: '₹4 - 5.5 LPA',
        minExperience: 2,
        skills: ['Tally', 'GST', 'Excel'],
        description: 'Manage monthly GST returns and supplier ledgers.',
        category: 'Accounts',
      });
    expect(createJob.status).toBe(201);
    const customJobId = createJob.body.data.id as string;
    expect(createJob.body.data.match.score).toBeGreaterThanOrEqual(80);

    // 4. Tailor resume for the job
    const tailor = await request(ctx.app).post(`/api/jobs/${customJobId}/tailor-resume`);
    expect(tailor.status).toBe(200);
    expect(tailor.body.data.tailoredSummary).toContain('Sahyadri Traders');

    // 5. Track application status transitions
    const createAppRes = await request(ctx.app)
      .post('/api/applications')
      .send({
        jobId: customJobId,
        status: 'saved',
        tailoredSummary: tailor.body.data.tailoredSummary,
        tailoredBullets: tailor.body.data.bulletSuggestions,
        recruiterNote: tailor.body.data.recruiterNote,
      });
    expect(createAppRes.status).toBe(201);
    const appId = createAppRes.body.data.id as string;

    const patchApp = await request(ctx.app)
      .patch(`/api/applications/${appId}`)
      .send({ status: 'applied', notes: 'Sent on Naukri & WhatsApp' });
    expect(patchApp.status).toBe(200);
    expect(patchApp.body.data.status).toBe('applied');
    expect(patchApp.body.data.appliedAt).toBeTruthy();

    // 6. Generate & update interview session
    const genInt = await request(ctx.app)
      .post('/api/interview/generate')
      .send({ jobId: customJobId });
    expect(genInt.status).toBe(201);
    expect(genInt.body.data.questions).toHaveLength(5);
    const sessionId = genInt.body.data.id as string;

    const patchInt = await request(ctx.app)
      .patch(`/api/interview/sessions/${sessionId}`)
      .send({ practiceNotes: 'Revised GSTR-3B steps', confidence: 4 });
    expect(patchInt.status).toBe(200);
    expect(patchInt.body.data.confidence).toBe(4);

    // 7. Settings & export
    const putSettings = await request(ctx.app)
      .put('/api/settings')
      .send({ language: 'hinglish', useLocalSlm: false });
    expect(putSettings.status).toBe(200);
    expect(putSettings.body.data.language).toBe('hinglish');

    const exportRes = await request(ctx.app).get('/api/export');
    expect(exportRes.status).toBe(200);
    expect(exportRes.body.profile.fullName).toBe('Rohan Mehta');
    expect(exportRes.body.applications).toHaveLength(1);
    expect(exportRes.body.interviewSessions).toHaveLength(1);
  });
});
