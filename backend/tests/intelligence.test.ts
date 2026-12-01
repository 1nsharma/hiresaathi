import { describe, expect, it } from 'vitest';
import {
  CareerIntelligenceService,
  OfflineCareerEngine,
  normalizeSkillList,
} from '../src/services/intelligence.service.js';
import type { Job, Profile, Settings } from '../src/types/domain.js';

const baseProfile: Profile = {
  fullName: 'Aarav Sharma',
  headline: 'Frontend Developer',
  city: 'Bengaluru',
  phone: '9876543210',
  email: 'aarav@example.com',
  experienceYears: 1.5,
  skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'],
  summary: 'Built responsive merchant dashboards with React.',
  education: 'B.Tech CSE',
  experienceText: 'Frontend intern & junior developer',
  preferredRoles: ['Frontend Developer'],
  preferredLanguage: 'en',
  updatedAt: new Date().toISOString(),
};

const frontendJob: Job = {
  id: 'job-1',
  title: 'Junior Frontend Developer (React)',
  company: 'FinPay India',
  location: 'Bengaluru',
  workMode: 'Hybrid',
  salaryRange: '₹4.5 - 7 LPA',
  minExperience: 1,
  skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'Git'],
  description: 'Build fast payment dashboards.',
  category: 'Tech',
  source: 'starter',
  createdAt: new Date().toISOString(),
};

describe('OfflineCareerEngine', () => {
  const engine = new OfflineCareerEngine();

  it('normalizes skill aliases cleanly', () => {
    expect(normalizeSkillList(['reactjs', 'JS', 'ms excel', 'Tally Prime', 'react'])).toEqual([
      'React',
      'JavaScript',
      'Excel',
      'Tally',
    ]);
  });

  it('parses contact, city, experience, and skills from pasted resume text', () => {
    const sample = `Priya Verma
Inside Sales & CRM Executive
Pune | +91 9811223344 | priya.verma@mail.com
2 years experience in B2B sales, CRM follow-ups, Excel, Hindi and English communication.`;
    const parsed = engine.parseResumeText(sample);
    expect(parsed.fullName).toBe('Priya Verma');
    expect(parsed.city).toBe('Pune');
    expect(parsed.phone).toContain('9811223344');
    expect(parsed.email).toBe('priya.verma@mail.com');
    expect(parsed.experienceYears).toBe(2);
    expect(parsed.skills).toEqual(expect.arrayContaining(['Sales', 'CRM', 'Excel', 'Hindi', 'English']));
  });

  it('scores matching profile high and reports matched/missing skills', () => {
    const result = engine.scoreJobMatch(baseProfile, frontendJob, 'en');
    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.matchedSkills).toEqual(
      expect.arrayContaining(['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'])
    );
    expect(result.missingSkills).toEqual(['Git']);
    expect(result.engineUsed).toBe('offline-rule-engine');
  });

  it('generates Hinglish explanation and recruiter note when requested', () => {
    const match = engine.scoreJobMatch(baseProfile, frontendJob, 'hinglish');
    expect(match.explanation).toContain('match');
    const tailored = engine.tailorResumeForJob(baseProfile, frontendJob, 'hinglish');
    expect(tailored.recruiterNote).toContain('Namaste FinPay India');
    expect(tailored.bulletSuggestions.length).toBeGreaterThanOrEqual(3);
  });

  it('generates 5 structured interview questions for any role', () => {
    const qs = engine.generateInterviewPrep(
      baseProfile,
      'Accounts & Tally GST Executive',
      'MetroMart',
      ['Tally', 'GST', 'Excel'],
      'hinglish'
    );
    expect(qs).toHaveLength(5);
    expect(qs[0].question.length).toBeGreaterThan(15);
    expect(qs[0].tip.length).toBeGreaterThan(10);
  });
});

describe('CareerIntelligenceService offline fallback', () => {
  it('falls back seamlessly to deterministic engine when Ollama is unreachable', async () => {
    const service = new CareerIntelligenceService();
    const settings: Settings = {
      language: 'en',
      useLocalSlm: true,
      ollamaUrl: 'http://127.0.0.1:59999',
      ollamaModel: 'llama3.2:3b',
      updatedAt: new Date().toISOString(),
    };

    const tailored = await service.tailorResume(baseProfile, frontendJob, settings);
    expect(tailored.engineUsed).toBe('offline-rule-engine');
    expect(tailored.tailoredSummary).toContain('FinPay India');

    const prep = await service.generateInterview(
      baseProfile,
      frontendJob.title,
      frontendJob.company,
      frontendJob.skills,
      settings
    );
    expect(prep.engineUsed).toBe('offline-rule-engine');
    expect(prep.questions).toHaveLength(5);
  });
});
