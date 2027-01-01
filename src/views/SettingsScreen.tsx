import { useState } from 'react';
import { Globe, Moon, Sun, User, RotateCcw, ChevronLeft } from 'lucide-react';
import { languages, useT, type LangCode } from '../i18n';
import type { Profile, Theme } from '../types';

type Props = {
  profile: Profile;
  language: LangCode;
  theme: Theme;
  onBack: () => void;
  onChangeLanguage: (l: LangCode) => void;
  onToggleTheme: () => void;
  onUpdateProfile: (p: Profile) => void;
  onResetProgress: () => void;
};

export default function SettingsScreen({
  profile,
  language,
  theme,
  onBack,
  onChangeLanguage,
  onToggleTheme,
  onUpdateProfile,
  onResetProgress,
}: Props) {
  const t = useT(language);
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [age, setAge] = useState(profile.age);
  const [savedMsg, setSavedMsg] = useState(false);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      firstName: firstName.trim() || profile.firstName,
      lastName: lastName.trim(),
      age: age.trim(),
    });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-4 flex items-center gap-3">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          aria-label={t.back}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">{t.nastroyka}</h1>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-5 space-y-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-bold">
          <Globe className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          {t.language}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {languages.map((l) => (
            <button
              key={l.code}
              onClick={() => onChangeLanguage(l.code)}
              className={`rounded-xl px-3 py-2.5 text-sm font-semibold flex items-center gap-2 transition-colors border ${
                language === l.code
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600'
              }`}
            >
              <span className="text-base">{l.flag}</span>
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-5 space-y-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-bold">
          {theme === 'light' ? (
            <Sun className="w-4 h-4 text-yellow-500" />
          ) : (
            <Moon className="w-4 h-4 text-blue-300" />
          )}
          {t.theme}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => theme !== 'light' && onToggleTheme()}
            className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-colors border ${
              theme === 'light'
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600'
            }`}
          >
            ☀️ {t.lightMode}
          </button>
          <button
            onClick={() => theme !== 'dark' && onToggleTheme()}
            className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-colors border ${
              theme === 'dark'
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600'
            }`}
          >
            🌙 {t.darkMode}
          </button>
        </div>
      </div>

      <form
        onSubmit={saveProfile}
        className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-5 space-y-3"
      >
        <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-bold">
          <User className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          {t.editProfile}
        </div>
        <input
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          placeholder={t.firstName}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          placeholder={t.lastName}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          value={age}
          onChange={(e) => setAge(e.target.value.replace(/\D/g, ''))}
          inputMode="numeric"
          placeholder={t.age}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="w-full bg-blue-700 text-white text-sm font-bold rounded-xl py-3 hover:bg-blue-800 transition-colors"
        >
          {savedMsg ? `✓ ${t.saved}` : t.save}
        </button>
      </form>

      <button
        onClick={() => {
          if (window.confirm(t.resetConfirm)) onResetProgress();
        }}
        className="w-full rounded-2xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 font-semibold py-3.5 flex items-center justify-center gap-2 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
      >
        <RotateCcw className="w-4 h-4" />
        {t.resetProgress}
      </button>
    </div>
  );
}
