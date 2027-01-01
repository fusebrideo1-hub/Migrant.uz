import { useMemo, useState } from 'react';
import { ChevronLeft, CheckCircle2, XCircle, RotateCcw, Shuffle } from 'lucide-react';
import { variants, QUESTIONS_TOTAL, type Question } from '../data/questions';
import { stripMarkers } from '../lib/markers';
import { useT, type LangCode } from '../i18n';

type Props = {
  language: LangCode;
  onBack: () => void;
};

type ExamQuestion = Question & { uid: string };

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

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateMixedExam(): ExamQuestion[] {
  const russianPool: ExamQuestion[] = [];
  const historyPool: ExamQuestion[] = [];
  const lawPool: ExamQuestion[] = [];

  variants.forEach((v) => {
    v.questions.forEach((q) => {
      const item: ExamQuestion = { ...q, uid: `${v.id}-${q.id}` };
      if (q.id <= 11) russianPool.push(item);
      else if (q.id <= 16) historyPool.push(item);
      else lawPool.push(item);
    });
  });

  const picked = [
    ...shuffleArray(russianPool).slice(0, 11),
    ...shuffleArray(historyPool).slice(0, 5),
    ...shuffleArray(lawPool).slice(0, 6),
  ];

  if (picked.length < QUESTIONS_TOTAL) {
    const all: ExamQuestion[] = variants.flatMap((v) =>
      v.questions.map((q) => ({ ...q, uid: `${v.id}-${q.id}` })),
    );
    return shuffleArray(all).slice(0, QUESTIONS_TOTAL);
  }

  return picked;
}

export default function ExamScreen({ language, onBack }: Props) {
  const t = useT(language);
  const [seed, setSeed] = useState(0);
  const [customPool, setCustomPool] = useState<ExamQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const examQuestions: ExamQuestion[] = useMemo(() => {
    if (customPool) return customPool;
    return generateMixedExam();
  }, [seed, customPool]);

  const totalCount = examQuestions.length;

  const score = examQuestions.reduce(
    (acc, q) => acc + (answers[q.uid] === q.correct ? 1 : 0),
    0,
  );

  const wrongQuestions = examQuestions.filter((q) => answers[q.uid] !== q.correct);
  const passed = totalCount === QUESTIONS_TOTAL ? score >= 12 : score === totalCount;

  const startNewRandomExam = () => {
    setCustomPool(null);
    setAnswers({});
    setSubmitted(false);
    setSeed((s) => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const retryWrongOnly = () => {
    if (wrongQuestions.length === 0) return;
    setCustomPool(shuffleArray(wrongQuestions));
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <div className="space-y-4 overflow-x-hidden">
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
              <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {customPool ? 'Xatolar ustida ishlash' : t.exam}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {customPool
                  ? `${totalCount} ta xato savolni qayta yechish`
                  : '352 ta savoldan 22 ta aralash imtihon'}
              </p>
            </div>
          </div>
          <span className="shrink-0 bg-blue-50 dark:bg-slate-700 text-blue-700 dark:text-blue-300 text-sm font-bold px-3 py-1 rounded-full">
            {submitted
              ? `${score} / ${totalCount}`
              : `${Object.keys(answers).length} / ${totalCount}`}
          </span>
        </div>

        {submitted && (
          <div
            className={`mt-4 rounded-xl p-4 text-center ${
              passed
                ? 'bg-emerald-200 text-emerald-950'
                : 'bg-red-200 text-red-950'
            }`}
          >
            <p className="font-extrabold text-xl tracking-wide">
              {passed ? '✅ O‘TDI' : '❌ O‘TMADI'}
            </p>
            <p className="font-bold text-base mt-1">
              Natija: {score} / {totalCount} ({Math.round((score / totalCount) * 100)}%)
            </p>
            <p className="text-xs mt-1 opacity-85">
              {passed
                ? 'Tabriklaymiz! Siz imtihondan muvaffaqiyatli o‘tdingiz.'
                : 'O‘tish bali: kamida 12 ta to‘g‘ri javob.'}
            </p>
          </div>
        )}
      </div>

      {examQuestions.map((q, index) => {
        const selected = answers[q.uid];
        return (
          <div
            key={q.uid}
            className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-5 space-y-3"
          >
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {t.question} #{index + 1}
            </span>
            <p className="text-base leading-relaxed font-medium text-slate-900 dark:text-slate-100">
              {submitted ? renderGreen(q.question) : stripMarkers(q.question)}
            </p>
            <div className="space-y-2">
              {q.options.map((opt, i) => {
                const isCorrect = i === q.correct;
                const isSelected = selected === i;
                let cls =
                  'border-slate-100 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:border-blue-300';
                if (submitted) {
                  if (isCorrect)
                    cls = 'border-emerald-400 bg-emerald-100 text-emerald-950 font-semibold';
                  else if (isSelected)
                    cls = 'border-red-400 bg-red-100 text-red-950 font-semibold';
                } else if (isSelected) {
                  cls = 'border-blue-400 bg-blue-100 text-blue-950 font-semibold';
                }
                return (
                  <button
                    key={i}
                    onClick={() => {
                      if (submitted) return;
                      setAnswers((a) => ({ ...a, [q.uid]: i }));
                    }}
                    className={`w-full text-left rounded-xl border px-4 py-3 text-sm leading-relaxed transition-all flex items-center justify-between gap-2 ${cls}`}
                  >
                    <span>{submitted ? renderGreen(opt) : stripMarkers(opt)}</span>
                    {submitted && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    )}
                    {submitted && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="space-y-2.5 pb-6">
        {!submitted ? (
          <button
            onClick={() => {
              setSubmitted(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            disabled={Object.keys(answers).length === 0}
            className="w-full bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-2xl py-4 hover:bg-blue-800 transition-colors"
          >
            {t.finish}
          </button>
        ) : (
          <div className="grid grid-cols-1 gap-2.5">
            {wrongQuestions.length > 0 && (
              <button
                onClick={retryWrongOnly}
                className="w-full inline-flex items-center justify-center gap-2 bg-amber-500 text-slate-950 font-bold rounded-2xl py-4 hover:bg-amber-600 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Xatolarni qayta yechish ({wrongQuestions.length} ta)
              </button>
            )}
            <button
              onClick={startNewRandomExam}
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-700 text-white font-bold rounded-2xl py-4 hover:bg-blue-800 transition-colors"
            >
              <Shuffle className="w-4 h-4" />
              Yangi aralash imtihon (22 savol)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
