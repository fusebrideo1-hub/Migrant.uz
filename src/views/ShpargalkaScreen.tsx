import { useMemo, useState } from 'react';
import { ChevronLeft, Gamepad2, List } from 'lucide-react';
import { variants, type Variant } from '../data/questions';
import { useT, type LangCode } from '../i18n';
import MatchGameScreen from './MatchGameScreen';
import WordsScreen from './WordsScreen';

type Props = {
  language: LangCode;
  onBack: () => void;
};

export default function ShpargalkaScreen({ language, onBack }: Props) {
  const t = useT(language);
  const [tab, setTab] = useState<'play' | 'words'>('play');
  const [variantId, setVariantId] = useState(1);

  const variant: Variant = useMemo(
    () => variants.find((v) => v.id === variantId) ?? variants[0],
    [variantId],
  );

  const nextVariant = () => {
    const idx = variants.findIndex((v) => v.id === variantId);
    if (idx < variants.length - 1) {
      setVariantId(variants[idx + 1].id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-20 -mx-4 px-4 pt-1 pb-3 bg-[#F1F5F9]/95 dark:bg-[#0F172A]/95 backdrop-blur">
        <div className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              aria-label={t.back}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.shpargalka}
            </h1>
          </div>

          <div className="mt-3 flex gap-1.5 bg-slate-100 dark:bg-slate-700 rounded-full p-1 w-fit">
            <button
              onClick={() => setTab('play')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                tab === 'play'
                  ? 'bg-blue-700 text-white shadow'
                  : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              {t.play}
            </button>
            <button
              onClick={() => setTab('words')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                tab === 'words'
                  ? 'bg-blue-700 text-white shadow'
                  : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              {t.words}
            </button>
          </div>

          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 -mb-1">
            {variants.map((v) => (
              <button
                key={v.id}
                onClick={() => setVariantId(v.id)}
                className={`shrink-0 w-9 h-9 rounded-full text-sm font-bold transition-colors ${
                  v.id === variantId
                    ? 'bg-blue-700 text-white shadow'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200'
                }`}
              >
                {v.id}
              </button>
            ))}
          </div>
        </div>
      </div>

      {tab === 'play' ? (
        <MatchGameScreen
          key={variant.id}
          language={language}
          variant={variant}
          onVariantWin={nextVariant}
        />
      ) : (
        <WordsScreen key={variant.id} language={language} variant={variant} />
      )}
    </div>
  );
}
