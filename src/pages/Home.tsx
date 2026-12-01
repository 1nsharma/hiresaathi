import React from 'react';
import { ArrowRight, Briefcase, CheckCircle2, FileText, MapPin, MessageSquare } from 'lucide-react';
import type { CopyDictionary } from '../lib/i18n';
import type { ApplicationRecord, JobWithMatch, NavTab, Profile } from '../lib/types';

interface HomeProps {
  profile: Profile;
  jobs: JobWithMatch[];
  applications: ApplicationRecord[];
  onNavigate: (tab: NavTab) => void;
  t: CopyDictionary;
}

function calculateProfileStrength(profile: Profile): number {
  const checks = [
    Boolean(profile.fullName.trim()),
    Boolean(profile.headline.trim()),
    Boolean(profile.city.trim()),
    Boolean(profile.phone.trim() || profile.email.trim()),
    profile.skills.length >= 3,
    Boolean(profile.summary.trim()),
    Boolean(profile.education.trim()),
    Boolean(profile.experienceText.trim()),
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}

export const Home: React.FC<HomeProps> = ({
  profile,
  jobs,
  applications,
  onNavigate,
  t,
}) => {
  const strength = calculateProfileStrength(profile);
  const topJobs = jobs.slice(0, 3);
  const firstName = profile.fullName.trim().split(/\s+/)[0];

  const counts = {
    saved: applications.filter((a) => a.status === 'saved').length,
    applied: applications.filter((a) => a.status === 'applied').length,
    interview: applications.filter((a) => a.status === 'interview').length,
    offer: applications.filter((a) => a.status === 'offer').length,
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">
              {t.homeGreetingPrefix}, {firstName || t.homeGreetingFallback}
            </h2>
            <p className="text-sm text-stone-600 mt-1 max-w-2xl">{t.homeSubtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('resume')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
            >
              <FileText className="w-4 h-4" />
              {t.quickActionResume}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-stone-100 text-stone-800 hover:bg-stone-200 transition-colors"
            >
              <Briefcase className="w-4 h-4" />
              {t.quickActionJobs}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('interview')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-stone-100 text-stone-800 hover:bg-stone-200 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              {t.quickActionInterview}
            </button>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-stone-100 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
            <div className="flex items-center justify-between text-sm font-semibold text-stone-800">
              <span>{t.profileStrengthTitle}</span>
              <span className="text-indigo-700">{strength}%</span>
            </div>
            <div className="mt-2.5 h-2.5 w-full rounded-full bg-stone-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${strength}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-stone-600">
              <span>
                {profile.skills.length > 0
                  ? `${profile.skills.length} skills saved (${profile.skills.slice(0, 4).join(', ')})`
                  : 'Add your skills to unlock accurate job match scores'}
              </span>
              {strength < 100 && (
                <button
                  type="button"
                  onClick={() => onNavigate('resume')}
                  className="font-semibold text-indigo-700 hover:underline shrink-0 ml-2"
                >
                  {t.profileCompleteCta} →
                </button>
              )}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-sm font-semibold text-stone-800 mb-2.5">{t.pipelineTitle}</div>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-white rounded-xl p-2.5 border border-stone-200">
                <div className="text-lg font-bold text-stone-900">{counts.saved}</div>
                <div className="text-xs text-stone-500">{t.pipelineSaved}</div>
              </div>
              <div className="bg-white rounded-xl p-2.5 border border-stone-200">
                <div className="text-lg font-bold text-indigo-700">{counts.applied}</div>
                <div className="text-xs text-stone-500">{t.pipelineApplied}</div>
              </div>
              <div className="bg-white rounded-xl p-2.5 border border-stone-200">
                <div className="text-lg font-bold text-amber-700">{counts.interview}</div>
                <div className="text-xs text-stone-500">{t.pipelineInterview}</div>
              </div>
              <div className="bg-white rounded-xl p-2.5 border border-stone-200">
                <div className="text-lg font-bold text-emerald-700">{counts.offer}</div>
                <div className="text-xs text-stone-500">{t.pipelineOffer}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-stone-900">{t.topMatchesTitle}</h3>
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-700 hover:underline"
          >
            {t.viewAllJobs}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topJobs.map((job) => (
            <div
              key={job.id}
              className="bg-white rounded-2xl border border-stone-200 p-5 flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold bg-stone-100 text-stone-700">
                      {job.category} · {job.workMode}
                    </span>
                    <h4 className="font-bold text-stone-900 mt-2 leading-snug">{job.title}</h4>
                    <p className="text-xs text-stone-600 mt-0.5">{job.company}</p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold shrink-0 ${
                      job.match.score >= 75
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : job.match.score >= 50
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          : 'bg-stone-100 text-stone-700 border border-stone-200'
                    }`}
                  >
                    {job.match.score}% {t.matchScoreLabel}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-stone-500 mt-3">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {job.location}
                  </span>
                  {job.salaryRange && <span>{job.salaryRange}</span>}
                </div>

                <p className="text-xs text-stone-600 mt-3 leading-relaxed">{job.match.explanation}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {job.match.matchedSkills.length}/{job.skills.length} skills
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('jobs')}
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  {t.tailorResumeBtn} →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
