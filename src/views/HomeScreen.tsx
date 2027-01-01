import { Settings } from 'lucide-react';
import Logo from '../components/Logo';
import { useT, type LangCode } from '../i18n';
import type { Profile, View } from '../types';

type Props = {
  profile: Profile;
  language: LangCode;
  onNavigate: (v: View) => void;
  onOpenSettings: () => void;
};

export default function HomeScreen({ profile, language, onNavigate, onOpenSettings }: Props) {
  const t = useT(language);

  const cards = [
    { view: 'video' as View, label: t.videoGuide, sub: '' },
    { view: 'shpargalka' as View, label: t.shpargalka, sub: `${t.play} · ${t.words}` },
    { view: 'practice' as View, label: t.allQuestions, sub: t.allQuestionsSub },
    { view: 'exam' as View, label: t.exam, sub: t.examSub },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Logo size={36} />
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-tight">
              {t.appTitle}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {profile.firstName} {profile.lastName}
            </p>
          </div>
        </div>
        <button
          onClick={onOpenSettings}
          className="w-10 h-10 rounded-full bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          aria-label={t.settings}
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-5">
        <h2 className="text-lg font-bold leading-snug text-slate-900 dark:text-slate-100">
          Rus tilini bilmasangiz ham{' '}
          <span className="bg-green-200 text-green-950 font-bold px-1.5 rounded">
            1 kunda
          </span>{' '}
          Patent imtihonidan o‘tasiz!
        </h2>
      </div>

      <div className="space-y-3">
        {cards.map((c) => (
          <button
            key={c.view}
            onClick={() => onNavigate(c.view)}
            className="w-full text-left rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-5 active:scale-[0.98] hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">{c.label}</h3>
                {c.sub && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{c.sub}</p>
                )}
              </div>
              <span className="text-slate-300 dark:text-slate-500 text-xl shrink-0">→</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
