import { ChevronLeft, Play } from 'lucide-react';
import { useT, type LangCode } from '../i18n';

type Props = {
  language: LangCode;
  onBack: () => void;
};

export default function VideoGuideScreen({ language, onBack }: Props) {
  const t = useT(language);

  const videos = [
    { id: 1, title: t.video1Title, desc: t.video1Desc },
    { id: 2, title: t.video2Title, desc: t.video2Desc },
  ];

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
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {t.videoGuide}
        </h1>
      </div>

      {videos.map((v) => (
        <div
          key={v.id}
          className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-4 space-y-3"
        >
          <div className="aspect-video w-full rounded-xl bg-slate-900 flex items-center justify-center">
            <Play className="w-10 h-10 text-white/80" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-snug">
              {v.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{v.desc}</p>
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">{t.videoSlot}</p>
        </div>
      ))}
    </div>
  );
}
