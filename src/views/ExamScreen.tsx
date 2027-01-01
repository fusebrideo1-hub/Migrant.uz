import { useMemo, useState } from 'react';
import { ChevronLeft, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { variants, QUESTIONS_TOTAL, type Variant, type Question } from '../data/questions';
import { stripMarkers } from '../lib/markers';
import { useT, type LangCode } from '../i18n';

type Props = {
  language: LangCode;
  onBack: () => void;
};

function renderGreen(text: string) {
  return text.split(/(\[green\].*?\[\/green\])/).map((part, i) => {
    const m = part.match(/^\[green\](.*?)\[\/green\]$/);
    return m ? (
      <mark key={i} className="bg-green-200 text-green-950 font-bold px-1.5 rounded">
        {m[1]}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    );
  });
}

export default function ExamScreen({ language, onBack }: Props) {
  const t = useT(language);
  const [variantId, setVariantId] = useState(1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const allVariants: Variant[] = useMemo(() => variants, []);

  const variant: Variant = useMemo(
    () => allVariants.find((v) => v.id === variantId) ?? allVariants[0],
    [allVariants, variantId],
  );

  const score = variant.questions.reduce(
    (acc, q) => acc + (answers[`${q.id}`] === q.correct ? 1 : 0),
    0,
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBack}
              className="w-9 h-9 shrink-0 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              aria-label={t.back}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t.exam}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.examDesc}</p>
            </div>
          </div>
          <span className="shrink-0 bg-blue-50 dark:bg-slate-700 text-blue-700 dark:text-blue-300 text-sm font-bold px-3 py-1 rounded-full">
            {submitted
              ? `${score} / ${QUESTIONS_TOTAL}`
              : `${Object.keys(answers).length} / ${QUESTIONS_TOTAL}`}
          </span>
        </div>

        <div className="mt-3 flex gap-1.5 bg-slate-100 dark:bg-slate-700 rounded-full p-1 w-fit">
          {variants.map((v) => (
            <button
              key={v.id}
              onClick={() => {
                setVariantId(v.id);
                setAnswers({});
                setSubmitted(false);
              }}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                v.id === variantId
                  ? 'bg-blue-700 text-white shadow'
                  : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              {v.title}
            </button>
          ))}
        </div>

        {submitted && (
          <div className="mt-4 rounded-xl bg-green-200 text-green-950 p-4 text-center">
            <p className="font-bold text-lg">
              {score} {t.of} {QUESTIONS_TOTAL}
            </p>
            <p className="text-sm mt-0.5">
              {score >= 18 ? 'Tabriklaymiz!' : 'Yana yodlash kerak.'}
            </p>
          </div>
        )}
      </div>

      {variant.questions.map((q) => {
        const selected = answers[`${q.id}`];
        return (
          <div
            key={q.id}
            className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-5 space-y-3"
          >
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {t.question} #{q.id}
            </span>
            <p className="text-base leading-relaxed font-medium text-slate-900 dark:text-slate-100">
              {submitted ? renderGreen(q.question) : stripMarkers(q.question)}
            </p>
            <div className="space-y-2">
              {q.options.map((opt, i) => {
                const isCorrect = i === q.correct;
                const isSelected = selected === i;
                let cls = 'border-slate-100 dark:border-slate-600 hover:border-blue-200';
                if (submitted) {
                  if (isCorrect) cls = 'border-green-300 bg-green-50';
                  else if (isSelected) cls = 'border-red-300 bg-red-50';
                } else if (isSelected) {
                  cls = 'border-blue-300 bg-blue-50';
                }
                return (
                  <button
                    key={i}
                    onClick={() => {
                      if (submitted) return;
                      setAnswers((a) => ({ ...a, [`${q.id}`]: i }));
                    }}
                    className={`w-full text-left rounded-xl border px-4 py-3 text-sm leading-relaxed transition-all flex items-center justify-between gap-2 text-slate-800 dark:text-slate-100 ${cls}`}
                  >
                    <span>{submitted ? renderGreen(opt) : stripMarkers(opt)}</span>
                    {submitted && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                    )}
                    {submitted && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="flex gap-3">
        {!submitted ? (
          <button
            onClick={() => setSubmitted(true)}
            disabled={Object.keys(answers).length === 0}
            className="flex-1 bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-2xl py-4 hover:bg-blue-800 transition-colors"
          >
            {t.finish}
          </button>
        ) : (
          <button
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-700 text-white font-bold rounded-2xl py-4 hover:bg-blue-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            {t.retake}
          </button>
        )}
      </div>
    </div>
  );
}
