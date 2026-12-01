import React, { useRef, useState } from 'react';
import { CheckCircle2, FileUp, Printer, Save, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { CopyDictionary } from '../lib/i18n';
import type { Profile } from '../lib/types';

interface ProfileResumeProps {
  profile: Profile;
  onProfileSaved: (next: Profile) => void;
  t: CopyDictionary;
}

export const ProfileResume: React.FC<ProfileResumeProps> = ({
  profile,
  onProfileSaved,
  t,
}) => {
  const [form, setForm] = useState<Profile>(profile);
  const [skillsInput, setSkillsInput] = useState<string>(profile.skills.join(', '));
  const [pasteText, setPasteText] = useState<string>('');
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const parseCommaList = (raw: string): string[] =>
    raw
      .split(/[,|\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const updated = await api.updateProfile({
        fullName: form.fullName.trim(),
        headline: form.headline.trim(),
        city: form.city.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        experienceYears: Number(form.experienceYears) || 0,
        skills: parseCommaList(skillsInput),
        summary: form.summary.trim(),
        education: form.education.trim(),
        experienceText: form.experienceText.trim(),
      });
      setForm(updated);
      setSkillsInput(updated.skills.join(', '));
      onProfileSaved(updated);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAutoFill = async () => {
    if (pasteText.trim().length < 10) return;
    setParsing(true);
    setError(null);
    try {
      const res = await api.parseResumeText(pasteText, true);
      if (res.profile) {
        setForm(res.profile);
        setSkillsInput(res.profile.skills.join(', '));
        onProfileSaved(res.profile);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not parse resume text');
    } finally {
      setParsing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setPasteText(text);
    e.target.value = '';
  };

  const previewSkills = parseCommaList(skillsInput);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-stone-900">{t.resumePageTitle}</h2>
          <p className="text-sm text-stone-600 mt-0.5">{t.resumePageSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-stone-900 text-white hover:bg-stone-800 shrink-0"
        >
          <Printer className="w-4 h-4" />
          {t.printResumeBtn}
        </button>
      </div>

      {error && (
        <div className="no-print p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="no-print xl:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-stone-900">{t.pasteResumeTitle}</h3>
                <p className="text-xs text-stone-500 mt-0.5">{t.pasteResumeHint}</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,text/plain"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-100 text-stone-700 hover:bg-stone-200 shrink-0"
              >
                <FileUp className="w-3.5 h-3.5" />
                {t.uploadTextFile}
              </button>
            </div>
            <textarea
              rows={3}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={t.pasteResumePlaceholder}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAutoFill}
                disabled={parsing || pasteText.trim().length < 10}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {t.autoFillBtn}
              </button>
            </div>
          </div>

          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {t.fullNameLabel}
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Priya Sharma"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {t.headlineLabel}
                </label>
                <input
                  type="text"
                  value={form.headline}
                  onChange={(e) => setForm({ ...form, headline: e.target.value })}
                  placeholder="e.g. Operations Executive / React Developer"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {t.cityLabel}
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Bengaluru, Pune, Noida"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {t.experienceYearsLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step={0.5}
                  value={form.experienceYears}
                  onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {t.phoneLabel}
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {t.emailLabel}
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {t.skillsLabel}
              </label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder={t.skillsHint}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {t.summaryLabel}
              </label>
              <textarea
                rows={3}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {t.experienceTextLabel}
              </label>
              <textarea
                rows={4}
                value={form.experienceText}
                onChange={(e) => setForm({ ...form, experienceText: e.target.value })}
                placeholder="Write key responsibilities, internships, or projects (one per line)..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {t.educationLabel}
              </label>
              <input
                type="text"
                value={form.education}
                onChange={(e) => setForm({ ...form, education: e.target.value })}
                placeholder="e.g. B.Com, Pune University (2023)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    {t.savedToast}
                  </span>
                )}
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {saving ? t.savingText : t.saveProfileBtn}
              </button>
            </div>
          </form>
        </div>

        <div className="xl:col-span-5">
          <div className="no-print text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
            {t.resumePreviewTitle}
          </div>
          <article className="print-resume bg-white rounded-2xl border border-stone-200 p-7 shadow-xs text-stone-900 space-y-5">
            <header className="border-b border-stone-300 pb-4">
              <h3 className="text-2xl font-bold tracking-tight text-stone-950">
                {form.fullName || 'Your Name'}
              </h3>
              <p className="text-sm font-medium text-indigo-700 mt-0.5">
                {form.headline || 'Target Job Title'}
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-600 mt-2">
                {form.city && <span>{form.city}</span>}
                {form.phone && <span>• {form.phone}</span>}
                {form.email && <span>• {form.email}</span>}
                <span>
                  •{' '}
                  {form.experienceYears > 0
                    ? `${form.experienceYears} yrs experience`
                    : 'Fresher / Entry-level'}
                </span>
              </div>
            </header>

            {form.summary && (
              <section>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Summary
                </h4>
                <p className="text-sm leading-relaxed text-stone-800">{form.summary}</p>
              </section>
            )}

            <section>
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                Core Skills
              </h4>
              <p className="text-sm text-stone-800">
                {previewSkills.length > 0 ? previewSkills.join(' • ') : 'Add your skills on the left'}
              </p>
            </section>

            {form.experienceText && (
              <section>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                  Experience &amp; Projects
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-sm text-stone-800">
                  {form.experienceText
                    .split(/\r?\n/)
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                </ul>
              </section>
            )}

            {form.education && (
              <section>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Education
                </h4>
                <p className="text-sm text-stone-800">{form.education}</p>
              </section>
            )}
          </article>
        </div>
      </div>
    </div>
  );
};
