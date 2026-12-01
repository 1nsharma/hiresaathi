import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Check,
  Copy,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import type { CopyDictionary } from '../lib/i18n';
import type {
  ApplicationRecord,
  ApplicationStatus,
  JobWithMatch,
  ResumeTailorResult,
  WorkMode,
} from '../lib/types';

interface JobsTrackerProps {
  jobs: JobWithMatch[];
  applications: ApplicationRecord[];
  onRefresh: () => Promise<void>;
  t: CopyDictionary;
}

const STATUS_OPTIONS: ApplicationStatus[] = ['saved', 'applied', 'interview', 'offer', 'archived'];

export const JobsTracker: React.FC<JobsTrackerProps> = ({
  jobs,
  applications,
  onRefresh,
  t,
}) => {
  const [view, setView] = useState<'browse' | 'tracker'>('browse');
  const [query, setQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [tailorJob, setTailorJob] = useState<JobWithMatch | null>(null);
  const [tailorResult, setTailorResult] = useState<ResumeTailorResult | null>(null);
  const [tailoring, setTailoring] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: '',
    workMode: 'On-site' as WorkMode,
    salaryRange: '',
    minExperience: 0,
    skillsText: '',
    description: '',
    category: 'Custom',
  });

  const trackedByJobId = useMemo(
    () => new Map(applications.map((a) => [a.jobId, a])),
    [applications]
  );

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter((job) =>
      `${job.title} ${job.company} ${job.location} ${job.category} ${job.skills.join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [jobs, query]);

  const handleCopy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleTailor = async (job: JobWithMatch) => {
    setTailorJob(job);
    setTailoring(true);
    setTailorResult(null);
    try {
      const res = await api.tailorResume(job.id);
      setTailorResult(res);
    } finally {
      setTailoring(false);
    }
  };

  const handleSaveJobToTracker = async (jobId: string, tailor?: ResumeTailorResult | null) => {
    await api.saveApplication({
      jobId,
      status: 'saved',
      ...(tailor
        ? {
            tailoredSummary: tailor.tailoredSummary,
            tailoredBullets: tailor.bulletSuggestions,
            recruiterNote: tailor.recruiterNote,
          }
        : {}),
    });
    await onRefresh();
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const skills = newJob.skillsText
      .split(/[,|\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!newJob.title.trim() || !newJob.company.trim() || skills.length === 0) return;
    await api.createJob({
      title: newJob.title.trim(),
      company: newJob.company.trim(),
      location: newJob.location.trim() || 'India',
      workMode: newJob.workMode,
      salaryRange: newJob.salaryRange.trim(),
      minExperience: Number(newJob.minExperience) || 0,
      skills,
      description: newJob.description.trim() || `${newJob.title.trim()} at ${newJob.company.trim()}`,
      category: newJob.category.trim() || 'Custom',
    });
    setNewJob({
      title: '',
      company: '',
      location: '',
      workMode: 'On-site',
      salaryRange: '',
      minExperience: 0,
      skillsText: '',
      description: '',
      category: 'Custom',
    });
    setShowAddModal(false);
    await onRefresh();
  };

  const handleStatusChange = async (appId: string, status: ApplicationStatus) => {
    await api.updateApplication(appId, { status });
    await onRefresh();
  };

  const handleNotesBlur = async (appId: string, notes: string) => {
    await api.updateApplication(appId, { notes });
    await onRefresh();
  };

  const handleDeleteApp = async (appId: string) => {
    await api.deleteApplication(appId);
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-stone-900">{t.jobsPageTitle}</h2>
          <p className="text-sm text-stone-600 mt-0.5">{t.jobsPageSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 shrink-0"
        >
          <Plus className="w-4 h-4" />
          {t.addJobBtn}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-stone-200/70 p-1 self-start">
          <button
            type="button"
            onClick={() => setView('browse')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
              view === 'browse' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
            }`}
          >
            {t.tabBrowseJobs} ({jobs.length})
          </button>
          <button
            type="button"
            onClick={() => setView('tracker')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
              view === 'tracker' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
            }`}
          >
            {t.tabMyTracker} ({applications.length})
          </button>
        </div>

        {view === 'browse' && (
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchJobsPlaceholder}
              className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        )}
      </div>

      {view === 'browse' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredJobs.map((job) => {
            const tracked = trackedByJobId.get(job.id);
            return (
              <div
                key={job.id}
                className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-stone-100 text-stone-700">
                          {job.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-stone-100 text-stone-600">
                          {job.workMode}
                        </span>
                        {job.source === 'custom' && (
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700">
                            Custom
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-stone-900 mt-2">{job.title}</h3>
                      <p className="text-xs font-medium text-stone-600">
                        {job.company} · <span className="inline-flex items-center gap-0.5"><MapPin className="w-3 h-3" />{job.location}</span>
                        {job.salaryRange ? ` · ${job.salaryRange}` : ''}
                      </p>
                    </div>

                    <div
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
                        job.match.score >= 75
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : job.match.score >= 50
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : 'bg-stone-100 text-stone-700 border border-stone-200'
                      }`}
                    >
                      {job.match.score}% {t.matchScoreLabel}
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 mt-3 leading-relaxed">{job.description}</p>
                  <p className="text-xs text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 mt-3">
                    {job.match.explanation}
                  </p>

                  <div className="mt-3 space-y-1.5 text-xs">
                    {job.match.matchedSkills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-emerald-700">{t.matchedSkillsLabel}:</span>
                        {job.match.matchedSkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                    {job.match.missingSkills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-amber-700">{t.missingSkillsLabel}:</span>
                        {job.match.missingSkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleTailor(job)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {t.tailorResumeBtn}
                  </button>

                  {tracked ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <Check className="w-3.5 h-3.5" />
                      {t.savedInTracker} ({tracked.status})
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSaveJobToTracker(job.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-stone-100 text-stone-800 hover:bg-stone-200"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {t.saveJobBtn}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-sm text-stone-600">
          <Briefcase className="w-8 h-8 text-stone-400 mx-auto mb-2" />
          {t.trackerEmpty}
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-stone-900">{app.job?.title || app.jobId}</h3>
                  <p className="text-xs text-stone-600">
                    {app.job?.company || 'Custom Job'} {app.job?.location ? `· ${app.job.location}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={app.status}
                    onChange={(e) => handleStatusChange(app.id, e.target.value as ApplicationStatus)}
                    className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-semibold bg-stone-50 text-stone-800 capitalize"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDeleteApp(app.id)}
                    aria-label="Remove from tracker"
                    className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                defaultValue={app.notes}
                onBlur={(e) => {
                  if (e.target.value !== app.notes) {
                    void handleNotesBlur(app.id, e.target.value);
                  }
                }}
                placeholder="Add follow-up notes, HR name, or interview date..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
              <h3 className="text-base font-bold text-stone-900">{t.addJobBtn}</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateJob} className="p-6 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Job Title *"
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                  className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Company Name *"
                  value={newJob.company}
                  onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                  className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="City (e.g. Pune)"
                  value={newJob.location}
                  onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                  className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
                <select
                  value={newJob.workMode}
                  onChange={(e) => setNewJob({ ...newJob, workMode: e.target.value as WorkMode })}
                  className="rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="On-site">On-site</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                </select>
                <input
                  placeholder="Salary Range (e.g. ₹4-6 LPA)"
                  value={newJob.salaryRange}
                  onChange={(e) => setNewJob({ ...newJob, salaryRange: e.target.value })}
                  className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  max={25}
                  placeholder="Min Experience (yrs)"
                  value={newJob.minExperience}
                  onChange={(e) => setNewJob({ ...newJob, minExperience: Number(e.target.value) })}
                  className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <input
                required
                placeholder="Required Skills (comma separated, e.g. Excel, Tally, GST) *"
                value={newJob.skillsText}
                onChange={(e) => setNewJob({ ...newJob, skillsText: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Paste job description or key responsibilities..."
                value={newJob.description}
                onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100"
                >
                  {t.closeBtn}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Save Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tailorJob && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-4">
              <div>
                <h3 className="text-lg font-bold text-stone-900">{t.tailorDrawerTitle}</h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  {tailorJob.title} · {tailorJob.company}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTailorJob(null)}
                className="p-2 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {tailoring && (
              <div className="p-8 text-center text-sm text-stone-600">
                Preparing your tailored resume points...
              </div>
            )}

            {tailorResult && (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                      Tailored Summary
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('summary', tailorResult.tailoredSummary)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedKey === 'summary' ? t.copiedToast : t.copyTextBtn}
                    </button>
                  </div>
                  <p className="text-sm text-stone-800 leading-relaxed">{tailorResult.tailoredSummary}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                      Resume Bullet Ideas
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy('bullets', tailorResult.bulletSuggestions.map((b) => `• ${b}`).join('\n'))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedKey === 'bullets' ? t.copiedToast : t.copyTextBtn}
                    </button>
                  </div>
                  <ul className="space-y-2">
                    {tailorResult.bulletSuggestions.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="p-3 rounded-xl bg-white border border-stone-200 text-sm text-stone-800"
                      >
                        • {bullet}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                      Ready-to-Send Recruiter Message
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('note', tailorResult.recruiterNote)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedKey === 'note' ? t.copiedToast : t.copyTextBtn}
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-sm text-stone-800 leading-relaxed">
                    {tailorResult.recruiterNote}
                  </pre>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    await handleSaveJobToTracker(tailorJob.id, tailorResult);
                    setTailorJob(null);
                    setView('tracker');
                  }}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  {t.saveToTrackerBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
