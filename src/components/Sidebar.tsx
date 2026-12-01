import React from 'react';
import {
  Briefcase,
  FileText,
  Home,
  MessageSquare,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { CopyDictionary } from '../lib/i18n';
import type { EngineType, Language, NavTab } from '../lib/types';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: Language;
  onToggleLanguage: (lang: Language) => void;
  engineMode: EngineType;
  onOpenSettings: () => void;
  t: CopyDictionary;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  language,
  onToggleLanguage,
  engineMode,
  onOpenSettings,
  t,
}) => {
  const navItems: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'resume', label: t.navResume, icon: FileText },
    { id: 'jobs', label: t.navJobs, icon: Briefcase },
    { id: 'interview', label: t.navInterview, icon: MessageSquare },
  ];

  return (
    <aside className="no-print w-full md:w-64 md:min-h-screen bg-white border-b md:border-b-0 md:border-r border-stone-200 flex flex-col justify-between shrink-0">
      <div className="p-4 md:p-5">
        <div className="flex items-center justify-between md:block">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              HS
            </div>
            <div>
              <h1 className="text-lg font-bold text-stone-900 leading-tight">{t.brandName}</h1>
              <p className="text-xs text-stone-500">{t.brandTagline}</p>
            </div>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleLanguage(language === 'en' ? 'hinglish' : 'en')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 text-stone-700 hover:bg-stone-200"
            >
              {language === 'en' ? 'EN → Hinglish' : 'Hinglish → EN'}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t.openSettings}
              className="p-2 rounded-lg text-stone-600 hover:bg-stone-100"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav className="mt-4 md:mt-6 grid grid-cols-4 md:grid-cols-1 gap-1.5" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col md:flex-row items-center md:justify-start justify-center gap-1.5 md:gap-3 px-2 md:px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="hidden md:flex flex-col gap-3 p-5 border-t border-stone-200">
        <div className="inline-flex rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => onToggleLanguage('en')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              language === 'en' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onToggleLanguage('hinglish')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              language === 'hinglish'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Hinglish
          </button>
        </div>

        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border ${
            engineMode === 'local-slm'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
        >
          {engineMode === 'local-slm' ? (
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{engineMode === 'local-slm' ? t.statusLocalHelperConnected : t.statusOfflineReady}</span>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition-colors"
        >
          <SettingsIcon className="w-4 h-4" />
          <span>{t.openSettings}</span>
        </button>
      </div>
    </aside>
  );
};
