import type {
  ApplicationRecord,
  ApplicationStatus,
  HealthResponse,
  InterviewSession,
  JobWithMatch,
  Profile,
  ResumeTailorResult,
  Settings,
  WorkMode,
} from './types';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });
  const payload = await res.json();
  if (!res.ok || payload.success === false) {
    throw new Error(payload?.error?.message || `Request failed (${res.status})`);
  }
  return payload;
}

export const api = {
  async getHealth(): Promise<HealthResponse> {
    return requestJson<HealthResponse>('/api/health');
  },

  async getProfile(): Promise<Profile> {
    const res = await requestJson<{ data: Profile }>('/api/profile');
    return res.data;
  },

  async updateProfile(input: Partial<Profile>): Promise<Profile> {
    const res = await requestJson<{ data: Profile }>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async parseResumeText(text: string, applyToProfile = true): Promise<{ profile?: Profile }> {
    const res = await requestJson<{ data: { profile?: Profile } }>('/api/profile/parse-text', {
      method: 'POST',
      body: JSON.stringify({ text, applyToProfile }),
    });
    return res.data;
  },

  async listJobs(): Promise<JobWithMatch[]> {
    const res = await requestJson<{ data: JobWithMatch[] }>('/api/jobs');
    return res.data;
  },

  async createJob(input: {
    title: string;
    company: string;
    location: string;
    workMode: WorkMode;
    salaryRange: string;
    minExperience: number;
    skills: string[];
    description: string;
    category: string;
  }): Promise<JobWithMatch> {
    const res = await requestJson<{ data: JobWithMatch }>('/api/jobs', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async deleteJob(jobId: string): Promise<void> {
    await requestJson(`/api/jobs/${jobId}`, { method: 'DELETE' });
  },

  async tailorResume(jobId: string): Promise<ResumeTailorResult> {
    const res = await requestJson<{ data: ResumeTailorResult }>(`/api/jobs/${jobId}/tailor-resume`, {
      method: 'POST',
    });
    return res.data;
  },

  async listApplications(): Promise<ApplicationRecord[]> {
    const res = await requestJson<{ data: ApplicationRecord[] }>('/api/applications');
    return res.data;
  },

  async saveApplication(input: {
    jobId: string;
    status?: ApplicationStatus;
    notes?: string;
    tailoredSummary?: string;
    tailoredBullets?: string[];
    recruiterNote?: string;
  }): Promise<ApplicationRecord> {
    const res = await requestJson<{ data: ApplicationRecord }>('/api/applications', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async updateApplication(
    id: string,
    input: Partial<{ status: ApplicationStatus; notes: string }>
  ): Promise<ApplicationRecord> {
    const res = await requestJson<{ data: ApplicationRecord }>(`/api/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async deleteApplication(id: string): Promise<void> {
    await requestJson(`/api/applications/${id}`, { method: 'DELETE' });
  },

  async listInterviewSessions(): Promise<InterviewSession[]> {
    const res = await requestJson<{ data: InterviewSession[] }>('/api/interview/sessions');
    return res.data;
  },

  async generateInterview(input: {
    jobId?: string;
    roleTitle?: string;
    company?: string;
    skills?: string[];
  }): Promise<InterviewSession> {
    const res = await requestJson<{ data: InterviewSession }>('/api/interview/generate', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async updateInterviewSession(
    id: string,
    input: Partial<{ practiceNotes: string; confidence: number }>
  ): Promise<InterviewSession> {
    const res = await requestJson<{ data: InterviewSession }>(`/api/interview/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async deleteInterviewSession(id: string): Promise<void> {
    await requestJson(`/api/interview/sessions/${id}`, { method: 'DELETE' });
  },

  async getSettings(): Promise<Settings> {
    const res = await requestJson<{ data: Settings }>('/api/settings');
    return res.data;
  },

  async updateSettings(input: Partial<Settings>): Promise<Settings> {
    const res = await requestJson<{ data: Settings }>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async testOllama(input: { ollamaUrl?: string; ollamaModel?: string }): Promise<{
    reachable: boolean;
    models: string[];
    configuredModelReady: boolean;
    ollamaUrl: string;
    ollamaModel: string;
  }> {
    const res = await requestJson<{
      data: {
        reachable: boolean;
        models: string[];
        configuredModelReady: boolean;
        ollamaUrl: string;
        ollamaModel: string;
      };
    }>('/api/settings/test-ollama', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.data;
  },
};
