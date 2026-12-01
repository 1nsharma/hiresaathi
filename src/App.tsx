import React, { useCallback, useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { SettingsModal } from './components/SettingsModal';
import { Home } from './pages/Home';
import { ProfileResume } from './pages/ProfileResume';
import { JobsTracker } from './pages/JobsTracker';
import { InterviewPrep } from './pages/InterviewPrep';
import { api } from './lib/api';
import { DICTIONARY } from './lib/i18n';
import type {
  ApplicationRecord,
  EngineType,
  InterviewSession,
  JobWithMatch,
  Language,
  NavTab,
  Profile,
  Settings,
} from './lib/types';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [jobs, setJobs] = useState<JobWithMatch[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [engineMode, setEngineMode] = useState<EngineType>('offline-rule-engine');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      setLoadError(null);
      const [health, prof, jobList, appList, sessionList, userSettings] = await Promise.all([
        api.getHealth(),
        api.getProfile(),
        api.listJobs(),
        api.listApplications(),
        api.listInterviewSessions(),
        api.getSettings(),
      ]);
      setEngineMode(health.intelligence.mode);
      setProfile(prof);
      setJobs(jobList);
      setApplications(appList);
      setSessions(sessionList);
      setSettings(userSettings);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Could not reach the local HireSaathi server. Please check that it is running.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleToggleLanguage = async (lang: Language) => {
    const updated = await api.updateSettings({ language: lang });
    setSettings(updated);
    await loadAll();
  };

  const language: Language = settings?.language || 'en';
  const t = DICTIONARY[language];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf8f5] text-stone-600 text-sm">
        Starting HireSaathi...
      </div>
    );
  }

  if (loadError || !profile || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf8f5] p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 p-6 text-center space-y-3">
          <h1 className="text-lg font-bold text-stone-900">HireSaathi Local Server Offline</h1>
          <p className="text-sm text-stone-600">{loadError}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadAll();
            }}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#faf8f5] text-stone-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        engineMode={engineMode}
        onOpenSettings={() => setSettingsOpen(true)}
        t={t}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        {activeTab === 'home' && (
          <Home
            profile={profile}
            jobs={jobs}
            applications={applications}
            onNavigate={setActiveTab}
            t={t}
          />
        )}
        {activeTab === 'resume' && (
          <ProfileResume
            profile={profile}
            onProfileSaved={async (next) => {
              setProfile(next);
              await loadAll();
            }}
            t={t}
          />
        )}
        {activeTab === 'jobs' && (
          <JobsTracker
            jobs={jobs}
            applications={applications}
            onRefresh={loadAll}
            t={t}
          />
        )}
        {activeTab === 'interview' && (
          <InterviewPrep
            jobs={jobs}
            sessions={sessions}
            onRefresh={loadAll}
            t={t}
          />
        )}
      </main>

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSaved={async (next) => {
          setSettings(next);
          await loadAll();
        }}
        t={t}
      />
    </div>
  );
}
