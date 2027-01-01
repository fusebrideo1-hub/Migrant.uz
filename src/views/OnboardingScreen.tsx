import { useState } from 'react';
import { useT, type LangCode } from '../i18n';
import type { Profile, Theme } from '../types';

type Props = {
  onContinue: (profile: Profile, language: LangCode, theme: Theme) => void;
  language: LangCode;
  theme: Theme;
};

export default function OnboardingScreen({ onContinue, language, theme }: Props) {
  const t = useT(language);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) return;
    onContinue(
      { firstName: firstName.trim(), lastName: lastName.trim(), age: age.trim() },
      language,
      theme,
    );
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#0F172A] flex items-center justify-center px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-6 space-y-4"
      >
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {t.appTitle}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 -mt-2">
          Ro‘yxatdan o‘tish
        </p>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {t.firstName}
          </label>
          <input
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {t.lastName}
          </label>
          <input
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {t.age}
          </label>
          <input
            value={age}
            onChange={(e) => setAge(e.target.value.replace(/\D/g, ''))}
            inputMode="numeric"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-700 text-white font-bold rounded-xl py-3.5 hover:bg-blue-800 transition-colors"
        >
          {t.continue}
        </button>
      </form>
    </div>
  );
}
