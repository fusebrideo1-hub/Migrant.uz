import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Star, Volume2, Pencil, ChevronLeft, ChevronRight } from 'lucide-react';
import { variants, QUESTIONS_TOTAL, type Variant, type Question } from '../data/questions';
import { stripMarkers } from '../lib/markers';
import { useT, type LangCode } from '../i18n';
import WordTapEditor from '@/components/WordTapEditor';

type Props = {
  language: LangCode;
  onBack: () => void;
  saved: Record<string, boolean>;
  onToggleSave: (key: string) => void;
  onEdit: (key: string, q: Question) => void;
};

export function renderGreen(text: string) {
  return text.split(/(\[green\].*?\[\/green\])/).map((part, i) => {
    const m = part.match(/^\[green\](.*?)\[\/green\]$/);
    return m ? (
      <mark key={i} className="bg-emerald-200 text-emerald-950 font-bold px-1.5 rounded">
        {m[1]}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    );
  });
}

export default function PracticeScreen({ language, onBack, saved, onToggleSave, onEdit }: Props) {
  const t = useT(language);
  const [variantId, setVariantId] = useState(1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, Question>>(() => {
    try {
      const raw = window.localStorage.getItem('patent_edits');
      return raw ? (JSON.parse(raw) as Record<string, Question>) : {};
    } catch {
      return {};
    }
  });

  const allVariants: Variant[] = useMemo(
    () =>
      variants.map((v) => ({
        ...v,
        questions: v.questions.map((q) => edits[`${v.id}:${q.id}`] ?? q),
      })),
    [edits],
  );

  const variant: Variant = useMemo(
    () => allVariants.find((v) => v.id === variantId) ?? allVariants[0],
    [allVariants, variantId],
  );

  const total = QUESTIONS_TOTAL;
  const answeredCount = variant.questions.filter(
    (q) => answers[`${variant.id}:${q.id}`] !== undefined,
  ).length;
  const remaining = total - answeredCount;

  const score = variant.questions.reduce(
    (acc, q) => acc + (answers[`${variant.id}:${q.id}`] === q.correct ? 1 : 0),
    0,
  );
  const percent = Math.round((score / total) * 100);

  const goVariant = (dir: -1 | 1) => {
    const idx = allVariants.findIndex((v) => v.id === variantId);
    const next = allVariants[(idx + dir + allVariants.length) % allVariants.length];
    setVariantId(next.id);
    setFinished(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToNextVariant = () => {
    const idx = allVariants.findIndex((v) => v.id === variantId);
    if (idx < allVariants.length - 1) {
      setVariantId(allVariants[idx + 1].id);
      setFinished(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const retry = () => {
    setAnswers((a) => {
      const next = { ...a };
      variant.questions.forEach((q) => delete next[`${variant.id}:${q.id}`]);
      return next;
    });
    setRevealed({});
    setFinished(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(stripMarkers(text));
    u.lang = 'ru-RU';
    window.speechSynthesis.speak(u);
  };

  const startEdit = (key: string) => {
    setEditing(key);
  };

  const saveEdit = (key: string, question: string) => {
    const existing = variants
      .find((v) => v.id === Number(key.split(':')[0]))
      ?.questions.find((q) => q.id === Number(key.split(':')[1]));
    if (existing) {
      setEdits((e) => {
        const next = { ...e, [key]: { ...existing, question } };
        try {
          window.localStorage.setItem('patent_edits', JSON.stringify(next));
        } catch {
          /* storage unavailable */
        }
        return next;
      });
    }
    setEditing(null);
  };

  return (
    <div className="space-y-4 pb-40">
      <div className="sticky top-0 z-20 -mx-4 px-4 pt-1 pb-3 bg-[#F1F5F9]/95 dark:bg-[#0F172A]/95 backdrop-blur">
        <div className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBack}
              className="w-9 h-9 shrink-0 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              aria-label={t.backHome}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
              ← {t.backHome}
            </h1>
          </div>

          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 -mb-1">
            {variants.map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  setVariantId(v.id);
                  setFinished(false);
                }}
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

      {variant.questions.length === 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-700 p-8 text-center text-sm text-slate-400">
          {t.noWords}
        </div>
      )}

      {variant.questions.map((q) => {
        const key = `${variant.id}:${q.id}`;
        const selected = answers[key];
        const isRevealed = !!revealed[key] || finished;
        return (
          <div
            key={q.id}
            className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t.question} #{q.id}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => speak(q.question)}
                  className="w-9 h-9 rounded-full bg-blue-50 dark:bg-slate-700 text-blue-700 dark:text-blue-300 flex items-center justify-center hover:bg-blue-100 transition-colors"
                  aria-label={t.readAloud}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onToggleSave(key)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                    saved[key]
                      ? 'bg-yellow-100 text-yellow-600'
                      : 'bg-slate-50 dark:bg-slate-700 text-slate-400'
                  }`}
                  aria-label={t.addToFavorites}
                >
                  <Star className={`w-4 h-4 ${saved[key] ? 'fill-current' : ''}`} />
                </button>
                <button
                  onClick={() => startEdit(key)}
                  className="w-9 h-9 rounded-full bg-slate-50 dark:bg-slate-700 text-slate-400 flex items-center justify-center hover:bg-slate-100 transition-colors"
                  aria-label={t.edit}
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              onClick={() => setRevealed((r) => ({ ...r, [key]: !r[key] }))}
              className="block text-left w-full text-base leading-relaxed font-medium text-slate-900 dark:text-slate-100"
            >
              {isRevealed ? renderGreen(q.question) : stripMarkers(q.question)}
            </button>

            <div className="space-y-2">
              {q.options.map((opt, i) => {
                const isCorrect = i === q.correct;
                const isSelected = selected === i;
                let cls = 'border-slate-100 dark:border-slate-600 hover:border-blue-200 text-slate-800 dark:text-slate-100';
                if (finished) {
                  if (isCorrect)
                    cls = 'border-emerald-300 bg-emerald-200 text-emerald-950 font-bold';
                  else if (isSelected)
                    cls = 'border-red-300 bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300';
                  else
                    cls = 'border-slate-100 dark:border-slate-600 text-slate-800 dark:text-slate-100';
                }
                return (
                  <button
                    key={i}
                    onClick={() => {
                      if (finished) return;
                      setAnswers((a) => ({ ...a, [key]: i }));
                    }}
                    className={`w-full text-left rounded-xl border px-4 py-3 text-sm leading-relaxed transition-all flex items-center justify-between gap-2 ${cls}`}
                  >
                    <span>{isRevealed ? renderGreen(opt) : stripMarkers(opt)}</span>
                    {!finished && isSelected && (
                      <span className="shrink-0 w-3.5 h-3.5 rounded-full bg-emerald-500" />
                    )}
                    {finished && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    )}
                    {finished && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {editing === key && (
              <WordTapEditor
                language={language}
                text={q.question}
                onSave={(newText) => saveEdit(key, newText)}
                onCancel={() => setEditing(null)}
              />
            )}
          </div>
        );
      })}

      {!finished ? (
        <button
          onClick={() => {
            setFinished(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          disabled={answeredCount === 0}
          className="w-full bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-2xl py-4 hover:bg-blue-800 transition-colors"
        >
          {t.finishBtn}
        </button>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-5 space-y-4">
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100 text-center">
            {t.result}
          </p>

          <div className="flex items-end justify-center gap-2">
            <span className="text-4xl font-extrabold text-slate-900 dark:text-slate-100">
              {percent}%
            </span>
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              {score} / {total}
            </span>
          </div>

          <div className="h-4 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-700">
            <div
              className="h-full bg-emerald-400 transition-all"
              style={{ width: `${percent}%` }}
            />
            <div
              className="h-full bg-red-400 transition-all"
              style={{ width: `${100 - percent}%` }}
            />
          </div>

          <div className="grid grid-cols-6 gap-2">
            {variant.questions.map((q) => {
              const ok = answers[`${variant.id}:${q.id}`] === q.correct;
              return (
                <div
                  key={q.id}
                  className={`rounded-lg py-2 text-center text-xs font-bold ${
                    ok
                      ? 'bg-emerald-200 text-emerald-950'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                  }`}
                >
                  Q{q.id} {ok ? '✓' : '✗'}
                </div>
              );
            })}
          </div>

          {percent < 85 && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3 text-center space-y-2">
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                {t.retryHint}
              </p>
              <button
                onClick={retry}
                className="text-xs font-bold text-blue-700 dark:text-blue-300 underline"
              >
                {t.retry}
              </button>
            </div>
          )}

          <button
            onClick={goToNextVariant}
            disabled={variantId >= allVariants.length}
            className="w-full bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-2xl py-4 hover:bg-blue-800 transition-colors"
          >
            {t.next}
          </button>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-t border-slate-100 dark:border-slate-700">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => goVariant(-1)}
            className="w-11 h-11 rounded-full bg-blue-700 text-white flex items-center justify-center hover:bg-blue-800 transition-colors"
            aria-label="←"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex flex-col items-center justify-center leading-none">
              <span>{total}</span>
              <span className="text-[9px] font-medium opacity-70">{t.question}</span>
            </div>
            <div className="w-11 h-11 rounded-full bg-blue-700 text-white text-xs font-bold flex flex-col items-center justify-center leading-none">
              <span>{remaining}</span>
              <span className="text-[9px] font-medium opacity-80">
                {language === 'uz' ? 'қолди' : language === 'ru' ? 'осталось' : 'left'}
              </span>
            </div>
          </div>
          <button
            onClick={() => goVariant(1)}
            className="w-11 h-11 rounded-full bg-blue-700 text-white flex items-center justify-center hover:bg-blue-800 transition-colors"
            aria-label="→"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
