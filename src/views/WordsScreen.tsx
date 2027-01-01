import { useMemo, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Variant } from '../data/questions';
import { firstKeyword } from '../lib/markers';
import { useT, type LangCode } from '../i18n';

type Props = {
  language: LangCode;
  variant: Variant;
};

const PAIRS_PER_STEP = 5;

function buildRoundQuestions(variant: Variant, round: number) {
  const qs = variant.questions;
  if (round === 0) return qs.slice(0, 10);
  if (round === 1) return qs.slice(10, 20);
  return qs.slice(20);
}

export default function WordsScreen({ language, variant }: Props) {
  const t = useT(language);
  const [openId, setOpenId] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const [step, setStep] = useState(0);

  const roundQuestions = useMemo(() => buildRoundQuestions(variant, round), [variant, round]);
  const stepQuestions = useMemo(
    () => roundQuestions.slice(step * PAIRS_PER_STEP, step * PAIRS_PER_STEP + PAIRS_PER_STEP),
    [roundQuestions, step],
  );

  const withKeyword = stepQuestions.filter((q) => firstKeyword(q.question));

  const navStep = (dir: -1 | 1) => {
    if (dir === -1) {
      if (step > 0) setStep(step - 1);
      else if (round > 0) {
        setRound(round - 1);
        setStep(1);
      }
    } else {
      if (step === 0) setStep(1);
      else if (round < 2) {
        setRound(round + 1);
        setStep(0);
      }
    }
  };

  return (
    <div className="space-y-2 pb-28">
      {withKeyword.length === 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-700 p-8 text-center text-sm text-slate-400">
          {t.noWords}
        </div>
      )}

      {withKeyword.map((q) => {
        const isOpen = openId === q.id;
        const keyword = firstKeyword(q.question);
        return (
          <div
            key={q.id}
            className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden"
          >
            <button
              onClick={() => setOpenId(isOpen ? null : q.id)}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
            >
              <span className="text-slate-400 dark:text-slate-500 shrink-0">
                {isOpen ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </span>
              <span className="bg-emerald-200 text-emerald-950 font-bold px-1.5 rounded text-sm">
                {keyword}
              </span>
            </button>

            {isOpen && (
              <div className="px-4 pb-4 space-y-2 border-t border-slate-100 dark:border-slate-700 pt-3">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t.questionNum} #{q.id}
                </p>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                  {q.question.split(/(\[green\].*?\[\/green\])/).map((part, i) => {
                    const m = part.match(/^\[green\](.*?)\[\/green\]$/);
                    return m ? (
                      <mark
                        key={i}
                        className="bg-emerald-200 text-emerald-950 font-bold px-1.5 rounded"
                      >
                        {m[1]}
                      </mark>
                    ) : (
                      <span key={i}>{part}</span>
                    );
                  })}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt, i) => (
                    <div
                      key={i}
                      className={`rounded-xl px-3 py-2 text-sm leading-relaxed ${
                        i === q.correct
                          ? 'bg-emerald-200 border border-emerald-300 text-emerald-950 font-bold'
                          : 'border border-slate-100 dark:border-slate-600 text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {opt.split(/(\[green\].*?\[\/green\])/).map((part, j) => {
                        const m = part.match(/^\[green\](.*?)\[\/green\]$/);
                        return m ? (
                          <mark
                            key={j}
                            className="bg-emerald-200 text-emerald-950 font-bold px-1.5 rounded"
                          >
                            {m[1]}
                          </mark>
                        ) : (
                          <span key={j}>{part}</span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}

      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-t border-slate-100 dark:border-slate-700">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => navStep(-1)}
            className="w-11 h-11 rounded-full bg-blue-700 text-white flex items-center justify-center hover:bg-blue-800 transition-colors"
            aria-label="<"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            {[0, 1, 2].map((r) => (
              <span
                key={r}
                className={`w-2.5 h-2.5 rounded-full ${
                  r === round ? 'bg-blue-700' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              />
            ))}
          </div>
          <button
            onClick={() => navStep(1)}
            className="w-11 h-11 rounded-full bg-blue-700 text-white flex items-center justify-center hover:bg-blue-800 transition-colors"
            aria-label=">"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
