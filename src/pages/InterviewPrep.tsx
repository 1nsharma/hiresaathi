import React, { useState } from 'react';
import { CheckCircle2, MessageSquare, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import type { CopyDictionary } from '../lib/i18n';
import type { InterviewSession, JobWithMatch } from '../lib/types';

interface InterviewPrepProps {
  jobs: JobWithMatch[];
  sessions: InterviewSession[];
  onRefresh: () => Promise<void>;
  t: CopyDictionary;
}

export const InterviewPrep: React.FC<InterviewPrepProps> = ({
  jobs,
  sessions,
  onRefresh,
  t,
}) => {
  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id || '');
  const [customRole, setCustomRole] = useState<string>('');
  const [generating, setGenerating] = useState(false);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savedSessionId, setSavedSessionId] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      await api.generateInterview(
        customRole.trim()
          ? { roleTitle: customRole.trim() }
          : selectedJobId
            ? { jobId: selectedJobId }
            : { roleTitle: 'Job Role' }
      );
      setCustomRole('');
      await onRefresh();
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveSession = async (session: InterviewSession, confidence?: number) => {
    const notes = draftNotes[session.id] ?? session.practiceNotes;
    await api.updateInterviewSession(session.id, {
      practiceNotes: notes,
      ...(typeof confidence === 'number' ? { confidence } : {}),
    });
    setSavedSessionId(session.id);
    setTimeout(() => setSavedSessionId(null), 1800);
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    await api.deleteInterviewSession(id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-stone-900">{t.interviewPageTitle}</h2>
        <p className="text-sm text-stone-600 mt-0.5">{t.interviewPageSubtitle}</p>
      </div>

      <form
        onSubmit={handleGenerate}
        className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold text-stone-700 mb-1">{t.pickJobLabel}</label>
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm bg-white"
          >
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} — {job.company}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-stone-700 mb-1">{t.customRoleLabel}</label>
          <input
            type="text"
            value={customRole}
            onChange={(e) => setCustomRole(e.target.value)}
            placeholder="e.g. Store Manager, Data Analyst"
            className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
          />
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={generating}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {generating ? 'Creating...' : t.generateQuestionsBtn}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-stone-900">{t.pastSessionsTitle}</h3>

        {sessions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-600">
            <MessageSquare className="w-8 h-8 text-stone-400 mx-auto mb-2" />
            Pick any job above to generate your first 5 practice questions.
          </div>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3">
                <div>
                  <h4 className="text-base font-bold text-stone-900">
                    {session.roleTitle}
                    {session.company ? ` · ${session.company}` : ''}
                  </h4>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {new Date(session.createdAt).toLocaleDateString()} ·{' '}
                    {session.engineUsed === 'local-slm' ? 'On-Device Helper' : 'Built-in Offline Guide'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(session.id)}
                  aria-label="Delete session"
                  className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                {session.questions.map((q, index) => (
                  <div key={q.id} className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700">
                        Q{index + 1} · {q.category}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-stone-900">{q.question}</p>
                    <p className="text-xs text-stone-700">
                      <span className="font-semibold">How to answer:</span> {q.sampleApproach}
                    </p>
                    <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                      Tip: {q.tip}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-stone-100 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {t.practiceNotesLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={draftNotes[session.id] ?? session.practiceNotes}
                    onChange={(e) =>
                      setDraftNotes({ ...draftNotes, [session.id]: e.target.value })
                    }
                    placeholder="Jot down bullet points you want to say in the interview..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-stone-700">{t.confidenceLabel}</span>
                    {[1, 2, 3, 4, 5].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => handleSaveSession(session, level)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold border ${
                          session.confidence === level
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    {savedSessionId === session.id && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t.savedToast}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSaveSession(session)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-stone-900 text-white hover:bg-stone-800"
                    >
                      {t.saveNotesBtn}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
