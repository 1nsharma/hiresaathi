export type Language = 'en' | 'hinglish';
export type WorkMode = 'On-site' | 'Hybrid' | 'Remote';
export type ApplicationStatus = 'saved' | 'applied' | 'interview' | 'offer' | 'archived';
export type EngineType = 'local-slm' | 'offline-rule-engine';
export type NavTab = 'home' | 'resume' | 'jobs' | 'interview';

export interface Profile {
  fullName: string;
  headline: string;
  city: string;
  phone: string;
  email: string;
  experienceYears: number;
  skills: string[];
  summary: string;
  education: string;
  experienceText: string;
  preferredRoles: string[];
  preferredLanguage: Language;
  updatedAt: string;
}

export interface Job {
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
  source: 'starter' | 'custom';
  createdAt: string;
}

export interface JobMatchResult {
  jobId: string;
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  explanation: string;
  engineUsed: EngineType;
  modelName?: string;
}

export interface JobWithMatch extends Job {
  match: JobMatchResult;
}

export interface ResumeTailorResult {
  jobId: string;
  tailoredSummary: string;
  keywordsToHighlight: string[];
  bulletSuggestions: string[];
  recruiterNote: string;
  matchedSkills: string[];
  missingSkills: string[];
  engineUsed: EngineType;
  modelName?: string;
}

export interface ApplicationRecord {
  id: string;
  jobId: string;
  status: ApplicationStatus;
  notes: string;
  tailoredSummary: string;
  tailoredBullets: string[];
  recruiterNote: string;
  appliedAt: string | null;
  updatedAt: string;
  job?: Job;
}

export interface InterviewQuestion {
  id: string;
  category: string;
  question: string;
  sampleApproach: string;
  tip: string;
}

export interface InterviewSession {
  id: string;
  jobId: string | null;
  roleTitle: string;
  company: string;
  questions: InterviewQuestion[];
  practiceNotes: string;
  confidence: number;
  engineUsed: EngineType;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  language: Language;
  useLocalSlm: boolean;
  ollamaUrl: string;
  ollamaModel: string;
  updatedAt: string;
}

export interface HealthResponse {
  status: string;
  db: string;
  jobsCount: number;
  intelligence: {
    mode: EngineType;
    offlineReady: boolean;
    ollamaReachable: boolean;
    ollamaModelReady: boolean;
    ollamaModel: string;
  };
}
