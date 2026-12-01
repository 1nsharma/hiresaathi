import type {
  EngineType,
  InterviewQuestion,
  Job,
  JobMatchResult,
  Language,
  Profile,
  ResumeTailorResult,
  Settings,
} from '../types/domain.js';

const SKILL_SYNONYMS: Record<string, string> = {
  react: 'React',
  reactjs: 'React',
  'react.js': 'React',
  js: 'JavaScript',
  javascript: 'JavaScript',
  es6: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  html: 'HTML',
  html5: 'HTML',
  css: 'CSS',
  css3: 'CSS',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  'tailwind css': 'Tailwind CSS',
  git: 'Git',
  github: 'Git',
  node: 'Node.js',
  nodejs: 'Node.js',
  'node.js': 'Node.js',
  python: 'Python',
  py: 'Python',
  sql: 'SQL',
  mysql: 'SQL',
  postgresql: 'SQL',
  postgres: 'SQL',
  sqlite: 'SQL',
  excel: 'Excel',
  'ms excel': 'Excel',
  'microsoft excel': 'Excel',
  vlookup: 'Excel',
  'pivot tables': 'Excel',
  tally: 'Tally',
  'tally prime': 'Tally',
  'tally erp': 'Tally',
  gst: 'GST',
  'gst filing': 'GST',
  tds: 'GST',
  accounting: 'Accounting',
  bookkeeping: 'Accounting',
  invoicing: 'Invoicing',
  billing: 'Invoicing',
  crm: 'CRM',
  salesforce: 'CRM',
  zoho: 'CRM',
  freshdesk: 'CRM',
  sales: 'Sales',
  'inside sales': 'Sales',
  'b2b sales': 'Sales',
  'lead generation': 'Sales',
  operations: 'Operations',
  mis: 'Operations',
  logistics: 'Operations',
  dispatch: 'Operations',
  'customer support': 'Customer Support',
  'customer service': 'Customer Support',
  'voice process': 'Customer Support',
  'chat support': 'Customer Support',
  communication: 'Communication',
  hindi: 'Hindi',
  english: 'English',
  'power bi': 'Power BI',
  powerbi: 'Power BI',
  'data analysis': 'Data Analysis',
  analytics: 'Data Analysis',
  'digital marketing': 'Digital Marketing',
  'social media': 'Digital Marketing',
  'meta ads': 'Digital Marketing',
  seo: 'SEO',
  canva: 'Canva',
  'content writing': 'Content Writing',
  copywriting: 'Content Writing',
  'it support': 'IT Support',
  'desktop support': 'IT Support',
  networking: 'Networking',
  windows: 'Windows',
  troubleshooting: 'Troubleshooting',
};

const KNOWN_CITIES = [
  'Bengaluru',
  'Bangalore',
  'Mumbai',
  'Delhi',
  'New Delhi',
  'Gurugram',
  'Gurgaon',
  'Noida',
  'Pune',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Jaipur',
  'Ahmedabad',
  'Lucknow',
  'Indore',
  'Chandigarh',
  'Kochi',
];

export function normalizeSkill(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  const mapped = SKILL_SYNONYMS[cleaned.toLowerCase()];
  if (mapped) return mapped;
  return cleaned
    .split(' ')
    .map((word) => (word.length <= 3 ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1)))
    .join(' ');
}

export function normalizeSkillList(skills: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of skills) {
    const norm = normalizeSkill(item);
    if (norm && !seen.has(norm.toLowerCase())) {
      seen.add(norm.toLowerCase());
      result.push(norm);
    }
  }
  return result;
}

export interface ParsedResumeFields {
  fullName?: string;
  email?: string;
  phone?: string;
  city?: string;
  experienceYears?: number;
  skills: string[];
  summary?: string;
  headline?: string;
}

export interface OllamaStatus {
  reachable: boolean;
  models: string[];
  configuredModelReady: boolean;
}

export class OllamaClient {
  async checkStatus(ollamaUrl: string, ollamaModel: string): Promise<OllamaStatus> {
    try {
      const res = await fetch(`${ollamaUrl.replace(/\/+$/, '')}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(1500),
      });
      if (!res.ok) {
        return { reachable: false, models: [], configuredModelReady: false };
      }
      const data = (await res.json()) as { models?: Array<{ name?: string }> };
      const models = (data.models ?? [])
        .map((m) => m.name)
        .filter((name): name is string => typeof name === 'string');
      const configuredModelReady = models.some(
        (m) => m === ollamaModel || m.startsWith(`${ollamaModel.split(':')[0]}:`)
      );
      return { reachable: true, models, configuredModelReady };
    } catch {
      return { reachable: false, models: [], configuredModelReady: false };
    }
  }

  async generateJson<T>(ollamaUrl: string, ollamaModel: string, prompt: string): Promise<T | null> {
    try {
      const res = await fetch(`${ollamaUrl.replace(/\/+$/, '')}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: ollamaModel,
          prompt,
          stream: false,
          format: 'json',
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) return null;
      const body = (await res.json()) as { response?: string };
      if (!body.response) return null;
      return JSON.parse(body.response) as T;
    } catch {
      return null;
    }
  }
}

export class OfflineCareerEngine {
  parseResumeText(rawText: string): ParsedResumeFields {
    const text = rawText.trim();
    if (!text) return { skills: [] };

    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = text.match(/(?:\+91[\s-]?)?[6-9]\d{9}/);
    const expMatch = text.match(/(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\b/i);

    let experienceYears: number | undefined;
    if (expMatch) {
      experienceYears = Number(expMatch[1]);
    } else if (/\bfresher\b/i.test(text)) {
      experienceYears = 0;
    }

    const lower = text.toLowerCase();
    const city = KNOWN_CITIES.find((c) => new RegExp(`\\b${c}\\b`, 'i').test(text));

    const detectedSkills: string[] = [];
    for (const [alias, canonical] of Object.entries(SKILL_SYNONYMS)) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(lower)) {
        detectedSkills.push(canonical);
      }
    }

    const explicitSkillsLine = text.match(/skills?\s*[:-]\s*([^\n]+)/i);
    if (explicitSkillsLine) {
      for (const piece of explicitSkillsLine[1].split(/[,|/•]+/)) {
        if (piece.trim().length > 1 && piece.trim().length < 32) {
          detectedSkills.push(piece.trim());
        }
      }
    }

    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const firstCandidateName = lines.find(
      (line) =>
        line.length >= 3 &&
        line.length <= 45 &&
        !line.includes('@') &&
        !/\d{5,}/.test(line) &&
        !/^(resume|curriculum vitae|cv|profile|summary|skills|experience)/i.test(line)
    );

    const secondLine = lines[1] && lines[1].length <= 80 && !lines[1].includes('@') ? lines[1] : undefined;

    return {
      fullName: firstCandidateName,
      headline: secondLine,
      email: emailMatch?.[0],
      phone: phoneMatch?.[0],
      city: city === 'Bangalore' ? 'Bengaluru' : city === 'Gurgaon' ? 'Gurugram' : city,
      experienceYears,
      skills: normalizeSkillList(detectedSkills),
      summary: lines.slice(0, 4).join(' ').slice(0, 260),
    };
  }

  scoreJobMatch(profile: Profile, job: Job, lang: Language = 'en'): JobMatchResult {
    const profileSkills = normalizeSkillList([
      ...profile.skills,
      ...this.extractSkillsFromText(`${profile.headline} ${profile.summary} ${profile.experienceText}`),
    ]);
    const jobSkills = normalizeSkillList(job.skills);

    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    for (const reqSkill of jobSkills) {
      const isMatched = profileSkills.some(
        (ps) =>
          ps.toLowerCase() === reqSkill.toLowerCase() ||
          ps.toLowerCase().includes(reqSkill.toLowerCase()) ||
          reqSkill.toLowerCase().includes(ps.toLowerCase())
      );
      if (isMatched) {
        matchedSkills.push(reqSkill);
      } else {
        missingSkills.push(reqSkill);
      }
    }

    const skillScore =
      jobSkills.length === 0 ? 45 : Math.round((matchedSkills.length / jobSkills.length) * 60);

    let expScore = 20;
    if (job.minExperience > 0) {
      if (profile.experienceYears >= job.minExperience) {
        expScore = 20;
      } else {
        expScore = Math.max(6, Math.round((profile.experienceYears / job.minExperience) * 20));
      }
    }

    const profileText = `${profile.headline} ${profile.summary} ${profile.preferredRoles.join(' ')}`.toLowerCase();
    const jobTokens = `${job.title} ${job.category}`.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
    const roleMatches = jobTokens.filter((tok) => profileText.includes(tok));
    const roleScore =
      jobTokens.length === 0 ? 8 : Math.min(15, Math.round((roleMatches.length / Math.min(4, jobTokens.length)) * 15));

    let locationScore = 2;
    if (job.workMode === 'Remote') {
      locationScore = 5;
    } else if (
      profile.city &&
      job.location.toLowerCase().includes(profile.city.trim().toLowerCase())
    ) {
      locationScore = 5;
    }

    const score = Math.min(99, Math.max(12, skillScore + expScore + roleScore + locationScore));

    const explanation = this.buildMatchExplanation({
      score,
      matchedSkills,
      missingSkills,
      job,
      profile,
      lang,
    });

    return {
      jobId: job.id,
      score,
      matchedSkills,
      missingSkills,
      explanation,
      engineUsed: 'offline-rule-engine',
    };
  }

  tailorResumeForJob(profile: Profile, job: Job, lang: Language = 'en'): ResumeTailorResult {
    const match = this.scoreJobMatch(profile, job, lang);
    const candidateName = profile.fullName.trim() || 'Job Seeker';
    const topMatched = match.matchedSkills.slice(0, 4);
    const expPhrase =
      profile.experienceYears > 0
        ? `${profile.experienceYears} year${profile.experienceYears === 1 ? '' : 's'} of practical experience`
        : 'strong hands-on project and learning readiness';

    const tailoredSummary =
      topMatched.length > 0
        ? `${candidateName} — ${profile.headline || job.title} applicant with ${expPhrase} in ${topMatched.join(', ')}. Ready to contribute to ${job.company}'s ${job.category.toLowerCase()} team in ${job.location} with dependable execution and clear communication.`
        : `Motivated ${job.title} candidate with ${expPhrase}, eager to bring strong ownership and quick learning to ${job.company} (${job.location}).`;

    const bulletSuggestions: string[] = [];
    if (topMatched.length > 0) {
      bulletSuggestions.push(
        `Applied ${topMatched.slice(0, 2).join(' and ')} to deliver accurate daily work and meet team turnaround goals.`
      );
    }
    bulletSuggestions.push(
      `Maintained clean records, checklists, and clear status updates aligned with ${job.company}'s ${job.category.toLowerCase()} workflows.`
    );
    if (match.missingSkills.length > 0) {
      bulletSuggestions.push(
        `Highlight any coursework, internship, or practice work involving ${match.missingSkills.slice(0, 2).join(' and ')} at the top of your resume.`
      );
    }
    bulletSuggestions.push(
      `Collaborated smoothly in ${job.workMode.toLowerCase()} setups and resolved routine issues without escalation delays.`
    );

    const recruiterNote =
      lang === 'hinglish'
        ? `Namaste ${job.company} Hiring Team,\n\nMain ${candidateName} hoon${profile.city ? ` (${profile.city} se)` : ''}. Maine ${job.title} role dekha aur mere paas ${topMatched.length > 0 ? topMatched.join(', ') : 'relevant practical'} skills hain. Apna updated resume attach kar raha/rahi hoon — agar suitable lage toh ek quick call par baat kar sakte hain. Dhanyavaad!`
        : `Hello ${job.company} Hiring Team,\n\nI am ${candidateName}${profile.city ? ` from ${profile.city}` : ''}, writing to apply for the ${job.title} role. My background covers ${topMatched.length > 0 ? topMatched.join(', ') : 'the core requirements'} with ${expPhrase}. Please find my updated resume attached. I would welcome a quick conversation this week.\n\nWarm regards,\n${candidateName}`;

    return {
      jobId: job.id,
      tailoredSummary,
      keywordsToHighlight: job.skills.slice(0, 6),
      bulletSuggestions: bulletSuggestions.slice(0, 4),
      recruiterNote,
      matchedSkills: match.matchedSkills,
      missingSkills: match.missingSkills,
      engineUsed: 'offline-rule-engine',
    };
  }

  generateInterviewPrep(
    profile: Profile,
    roleTitle: string,
    company: string,
    skills: string[],
    lang: Language = 'en'
  ): InterviewQuestion[] {
    const cleanRole = roleTitle.trim() || 'Job Role';
    const cleanCompany = company.trim() || 'the company';
    const focusSkills = normalizeSkillList(skills.length ? skills : profile.skills).slice(0, 3);
    const primarySkill = focusSkills[0] || 'your core work tool';
    const secondarySkill = focusSkills[1] || 'daily reporting';
    const lowerRole = `${cleanRole} ${focusSkills.join(' ')}`.toLowerCase();

    const isTech = /(react|javascript|typescript|frontend|python|sql|data|developer|it support)/.test(
      lowerRole
    );
    const isAccounts = /(tally|gst|account|invoic|billing)/.test(lowerRole);
    const isSalesOrSupport = /(sales|counselor|support|crm|customer)/.test(lowerRole);

    const roleQuestion: InterviewQuestion = isTech
      ? {
          id: 'q-1',
          category: 'Role Skill',
          question: `Walk me through a real task or project where you used ${primarySkill} and ${secondarySkill}. What broke or got tricky, and how did you fix it?`,
          sampleApproach: `Start with the goal, explain the exact step you took in ${primarySkill}, mention how you tested it, and share the final result.`,
          tip:
            lang === 'hinglish'
              ? 'Real example dein, chahe college ya self-project ho — clear steps batane se confidence dikhta hai.'
              : 'Keep your answer specific: describe one real problem, your exact fix, and how you verified it.',
        }
      : isAccounts
        ? {
            id: 'q-1',
            category: 'Role Skill',
            question: `How do you double-check invoices, ${primarySkill} entries, and monthly reconciliation so zero mismatches go through?`,
            sampleApproach:
              'Explain your step-by-step checklist: matching PO/invoice numbers, tax rates, party ledgers, and closing balances.',
            tip:
              lang === 'hinglish'
                ? 'Accuracy aur checklist habit par focus karein — accounts roles mein yeh sabse zyada matter karta hai.'
                : 'Emphasize accuracy, cross-checking habits, and meeting monthly filing deadlines.',
          }
        : isSalesOrSupport
          ? {
              id: 'q-1',
              category: 'Role Skill',
              question: `Suppose a customer or prospect is confused or upset on a call. How do you calm them down and guide them to a clear next step?`,
              sampleApproach:
                'Listen without interrupting, repeat their concern in simple words, confirm the timeline, and log the update cleanly.',
              tip:
                lang === 'hinglish'
                  ? 'Polite tone aur active listening dikhayein — short, warm example best kaam karta hai.'
                  : 'Show patience, clear listening, and ownership from first call to closure.',
            }
          : {
              id: 'q-1',
              category: 'Role Skill',
              question: `In a ${cleanRole} role, how do you organize daily tasks using ${primarySkill} when multiple deadlines arrive together?`,
              sampleApproach:
                'Describe how you list urgent vs routine items, keep trackers updated, and flag blockers early.',
              tip:
                lang === 'hinglish'
                  ? 'Apna daily routine aur priority set karne ka simple tarika batayein.'
                  : 'Share a simple example of prioritizing tasks and keeping teammates informed.',
            };

    return [
      roleQuestion,
      {
        id: 'q-2',
        category: 'Practical',
        question: `What attracts you to ${cleanCompany} and this ${cleanRole} opening?`,
        sampleApproach: `Connect 1 thing you like about ${cleanCompany}'s work with 2 of your strengths (${focusSkills.join(', ') || 'reliability & quick learning'}).`,
        tip:
          lang === 'hinglish'
            ? 'Sirf salary mat bolein — role mein aap kya value add kar sakte hain woh batayein.'
            : 'Focus on how your skills match the daily work and why you want to grow here.',
      },
      {
        id: 'q-3',
        category: 'Practical',
        question: `Tell me about a time you noticed a mistake before it reached a customer or manager. What did you do?`,
        sampleApproach: 'Use STAR: Situation, Task, Action you took immediately, and Result (saved time/error).',
        tip:
          lang === 'hinglish'
            ? 'Chhoti si galti pakadna bhi achha example hai — dikhayein ki aap ownership lete hain.'
            : 'Even a small catch counts — interviewers love candidates who take quiet ownership.',
      },
      {
        id: 'q-4',
        category: 'HR & Culture',
        question: `If you join us and face a tool or task you haven't used before, how will you pick it up in week one?`,
        sampleApproach:
          'Explain how you read guides, shadow a teammate, test in small steps, and ask sharp questions instead of guessing.',
        tip:
          lang === 'hinglish'
            ? 'Seekhne ki readiness dikhayein — koi bhi fresher ya experienced sab kuch pehle din se nahi jaanta.'
            : 'Show a structured learning habit rather than claiming you already know everything.',
      },
      {
        id: 'q-5',
        category: 'HR & Culture',
        question: `Tell me about yourself in 60 seconds, and why should we shortlist you for ${cleanRole}?`,
        sampleApproach: `Cover your background (${profile.city || 'location'}), top strengths (${focusSkills.join(', ') || 'hard work & communication'}), and what you want to achieve next.`,
        tip:
          lang === 'hinglish'
            ? '60 seconds se kam rakhein: naam, kaam/skills, ek achievement, aur is role ke liye excitement.'
            : 'Keep it crisp under 60 seconds: current background, top 2 strengths, and readiness for this role.',
      },
    ];
  }

  private extractSkillsFromText(text: string): string[] {
    const lower = text.toLowerCase();
    const found: string[] = [];
    for (const [alias, canonical] of Object.entries(SKILL_SYNONYMS)) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(lower)) {
        found.push(canonical);
      }
    }
    return normalizeSkillList(found);
  }

  private buildMatchExplanation(params: {
    score: number;
    matchedSkills: string[];
    missingSkills: string[];
    job: Job;
    profile: Profile;
    lang: Language;
  }): string {
    const { score, matchedSkills, missingSkills, job, lang } = params;
    if (lang === 'hinglish') {
      const matchedPart =
        matchedSkills.length > 0
          ? `Aapki ${matchedSkills.slice(0, 3).join(', ')} skills is role se match karti hain.`
          : 'Is role ke liye apni profile mein aur skills add karne se score badhega.';
      const missingPart =
        missingSkills.length > 0
          ? ` ${missingSkills.slice(0, 2).join(', ')} highlight ya revise karne par strong chance banega.`
          : ` Saari main skills match ho rahi hain!`;
      const tier = score >= 75 ? 'Badhiya match' : score >= 50 ? 'Accha match' : 'Seekhne layak option';
      return `${tier} (${job.workMode}): ${matchedPart}${missingPart}`;
    }

    const matchedPart =
      matchedSkills.length > 0
        ? `Matches your ${matchedSkills.slice(0, 3).join(', ')} skills.`
        : 'Add more matching skills to your profile to lift this score.';
    const missingPart =
      missingSkills.length > 0
        ? ` Adding or brushing up on ${missingSkills.slice(0, 2).join(', ')} will strengthen your application.`
        : ' You already cover the key skills for this role.';
    return `${matchedPart}${missingPart}`;
  }
}

export class CareerIntelligenceService {
  readonly ollama = new OllamaClient();
  readonly offline = new OfflineCareerEngine();

  async scoreJobMatch(profile: Profile, job: Job, settings: Settings): Promise<JobMatchResult> {
    return this.offline.scoreJobMatch(profile, job, settings.language);
  }

  async tailorResume(profile: Profile, job: Job, settings: Settings): Promise<ResumeTailorResult> {
    const fallback = this.offline.tailorResumeForJob(profile, job, settings.language);
    if (!settings.useLocalSlm) {
      return fallback;
    }

    const status = await this.ollama.checkStatus(settings.ollamaUrl, settings.ollamaModel);
    if (!status.reachable || !status.configuredModelReady) {
      return fallback;
    }

    const prompt = `You are a practical career coach for Indian job seekers. Return ONLY valid JSON with keys: tailoredSummary (string, 2-3 lines), keywordsToHighlight (array of strings), bulletSuggestions (array of 3-4 short action bullets), recruiterNote (string, polite 4-line message).
Language style: ${settings.language === 'hinglish' ? 'Warm, simple Hinglish' : 'Warm, clear everyday English'}.
Candidate: name=${profile.fullName || 'Applicant'}, city=${profile.city || 'India'}, experienceYears=${profile.experienceYears}, skills=${profile.skills.join(', ')}.
Job: title=${job.title}, company=${job.company}, location=${job.location}, skills=${job.skills.join(', ')}, description=${job.description}.`;

    const llmData = await this.ollama.generateJson<{
      tailoredSummary?: string;
      keywordsToHighlight?: string[];
      bulletSuggestions?: string[];
      recruiterNote?: string;
    }>(settings.ollamaUrl, settings.ollamaModel, prompt);

    if (
      !llmData ||
      typeof llmData.tailoredSummary !== 'string' ||
      !Array.isArray(llmData.bulletSuggestions) ||
      typeof llmData.recruiterNote !== 'string'
    ) {
      return fallback;
    }

    return {
      jobId: job.id,
      tailoredSummary: llmData.tailoredSummary.trim() || fallback.tailoredSummary,
      keywordsToHighlight: Array.isArray(llmData.keywordsToHighlight)
        ? llmData.keywordsToHighlight.filter((s): s is string => typeof s === 'string').slice(0, 6)
        : fallback.keywordsToHighlight,
      bulletSuggestions: llmData.bulletSuggestions
        .filter((s): s is string => typeof s === 'string')
        .slice(0, 4),
      recruiterNote: llmData.recruiterNote.trim() || fallback.recruiterNote,
      matchedSkills: fallback.matchedSkills,
      missingSkills: fallback.missingSkills,
      engineUsed: 'local-slm',
      modelName: settings.ollamaModel,
    };
  }

  async generateInterview(
    profile: Profile,
    roleTitle: string,
    company: string,
    skills: string[],
    settings: Settings
  ): Promise<{ questions: InterviewQuestion[]; engineUsed: EngineType; modelName?: string }> {
    const fallbackQuestions = this.offline.generateInterviewPrep(
      profile,
      roleTitle,
      company,
      skills,
      settings.language
    );

    if (!settings.useLocalSlm) {
      return { questions: fallbackQuestions, engineUsed: 'offline-rule-engine' };
    }

    const status = await this.ollama.checkStatus(settings.ollamaUrl, settings.ollamaModel);
    if (!status.reachable || !status.configuredModelReady) {
      return { questions: fallbackQuestions, engineUsed: 'offline-rule-engine' };
    }

    const prompt = `Return ONLY valid JSON with key "questions": an array of 5 objects, each with keys "category" (string), "question" (string), "sampleApproach" (string), "tip" (string).
Language for tips: ${settings.language === 'hinglish' ? 'Simple friendly Hinglish' : 'Simple friendly English'}.
Role: ${roleTitle} at ${company || 'a company'}. Skills: ${skills.join(', ')}. Candidate experience: ${profile.experienceYears} years.`;

    const llmData = await this.ollama.generateJson<{
      questions?: Array<{
        category?: string;
        question?: string;
        sampleApproach?: string;
        tip?: string;
      }>;
    }>(settings.ollamaUrl, settings.ollamaModel, prompt);

    if (!llmData || !Array.isArray(llmData.questions) || llmData.questions.length < 3) {
      return { questions: fallbackQuestions, engineUsed: 'offline-rule-engine' };
    }

    const normalized = llmData.questions
      .filter((q) => typeof q.question === 'string' && q.question.trim().length > 0)
      .slice(0, 5)
      .map((q, idx) => ({
        id: `q-${idx + 1}`,
        category: typeof q.category === 'string' && q.category.trim() ? q.category : 'Interview',
        question: q.question!.trim(),
        sampleApproach:
          typeof q.sampleApproach === 'string' && q.sampleApproach.trim()
            ? q.sampleApproach
            : fallbackQuestions[idx % fallbackQuestions.length].sampleApproach,
        tip:
          typeof q.tip === 'string' && q.tip.trim()
            ? q.tip
            : fallbackQuestions[idx % fallbackQuestions.length].tip,
      }));

    if (normalized.length < 3) {
      return { questions: fallbackQuestions, engineUsed: 'offline-rule-engine' };
    }

    return {
      questions: normalized,
      engineUsed: 'local-slm',
      modelName: settings.ollamaModel,
    };
  }
}
