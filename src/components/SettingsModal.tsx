import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Loader2, WifiOff, X } from 'lucide-react';
import { api } from '../lib/api';
import type { CopyDictionary } from '../lib/i18n';
import type { Language, Settings } from '../lib/types';

interface SettingsModalProps {
  open: boolean;
  settings: Settings;
  onClose: () => void;
  onSaved: (next: Settings) => void;
  t: CopyDictionary;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onClose,
  onSaved,
  t,
}) => {
  const [language, setLanguage] = useState<Language>(settings.language);
  const [useLocalSlm, setUseLocalSlm] = useState<boolean>(settings.useLocalSlm);
  const [ollamaUrl, setOllamaUrl] = useState<string>(settings.ollamaUrl);
  const [ollamaModel, setOllamaModel] = useState<string>(settings.ollamaModel);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testMessage, setTestMessage] = useState<string | null>(null);
  const [testOk, setTestOk] = useState<boolean>(false);

  useEffect(() => {
    if (open) {
      setLanguage(settings.language);
      setUseLocalSlm(settings.useLocalSlm);
      setOllamaUrl(settings.ollamaUrl);
      setOllamaModel(settings.ollamaModel);
      setTestMessage(null);
    }
  }, [open, settings]);

  if (!open) return null;

  const handleTest = async () => {
    setTesting(true);
    setTestMessage(null);
    try {
      const res = await api.testOllama({ ollamaUrl, ollamaModel });
      if (res.reachable && res.configuredModelReady) {
        setTestOk(true);
        setTestMessage(`Connected! Model "${res.ollamaModel}" is ready on your device.`);
      } else if (res.reachable) {
        setTestOk(false);
        setTestMessage(
          `Ollama is running, but "${res.ollamaModel}" was not found. Available: ${res.models.join(', ') || 'none'}. Offline engine will handle everything meanwhile.`
        );
      } else {
        setTestOk(false);
        setTestMessage('Ollama is not running right now. Built-in offline mode works 100% automatically.');
      }
    } catch (err) {
      setTestOk(false);
      setTestMessage(err instanceof Error ? err.message : 'Could not check Ollama.');
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateSettings({
        language,
        useLocalSlm,
        ollamaUrl: ollamaUrl.trim() || 'http://localhost:11434',
        ollamaModel: ollamaModel.trim() || 'llama3.2:3b',
      });
      onSaved(updated);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
          <div>
            <h2 className="text-lg font-bold text-stone-900">{t.settingsTitle}</h2>
            <p className="text-xs text-stone-500 mt-0.5">{t.settingsSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-800 mb-1.5">{t.languageLabel}</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`py-2 px-3 rounded-xl text-sm font-medium border ${
                  language === 'en'
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                    : 'bg-white border-stone-200 text-stone-700'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hinglish')}
                className={`py-2 px-3 rounded-xl text-sm font-medium border ${
                  language === 'hinglish'
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                    : 'bg-white border-stone-200 text-stone-700'
                }`}
              >
                Hinglish (Hindi + EN)
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={useLocalSlm}
                onChange={(e) => setUseLocalSlm(e.target.checked)}
                className="mt-1 rounded border-stone-300 text-indigo-600 focus:ring-indigo-500"
              />
              <div>
                <span className="block text-sm font-semibold text-stone-800">{t.localHelperToggle}</span>
                <span className="block text-xs text-stone-500 mt-0.5">{t.localHelperHint}</span>
              </div>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">{t.ollamaUrlLabel}</label>
                <input
                  type="url"
                  value={ollamaUrl}
                  onChange={(e) => setOllamaUrl(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">{t.ollamaModelLabel}</label>
                <input
                  type="text"
                  value={ollamaModel}
                  onChange={(e) => setOllamaModel(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTest}
                disabled={testing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-stone-300 text-stone-700 hover:bg-stone-100"
              >
                {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {t.testConnectionBtn}
              </button>
              {testMessage && (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs ${
                    testOk ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {testOk ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <WifiOff className="w-3.5 h-3.5 shrink-0" />}
                  {testMessage}
                </span>
              )}
            </div>
          </div>

          <div className="pt-1">
            <a
              href="/api/export"
              download="hiresaathi-backup.json"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-stone-100 text-stone-800 hover:bg-stone-200 transition-colors"
            >
              <Download className="w-4 h-4" />
              {t.exportDataBtn}
            </a>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100"
            >
              {t.closeBtn}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? t.savingText : t.saveSettingsBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
