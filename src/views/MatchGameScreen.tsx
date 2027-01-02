import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, XCircle } from 'lucide-react';
import type { Question, Variant } from '../data/questions';
import { stripMarkers } from '../lib/markers';
import { useT, type LangCode } from '../i18n';

type Props = {
  language: LangCode;
  variant: Variant;
  onVariantWin: () => void;
};

const PAIRS_PER_STEP = 5;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function extractKeyword(questionText: string): string {
  const matches = [...questionText.matchAll(/\[green\](.*?)\[\/green\]/g)].map((m) => m[1].trim());
  if (matches.length > 0) {
    return matches.join(' / ');
  }
  const clean = stripMarkers(questionText).replace(/_+/g, '').trim();
  const words = clean.split(/\s+/).slice(0, 3).join(' ');
  return words ? `${words}...` : clean;
}

type Pick = { qid: number; side: 'left' | 'right' } | null;

export default function MatchGameScreen({ language, variant, onVariantWin }: Props) {
  const t = useT(language);
  const [round, setRound] = useState(0); // 0 | 1 | 2
  const [step, setStep] = useState(0); // 0 | 1
  const [seed, setSeed] = useState(0);
  const [leftPick, setLeftPick] = useState<Pick>(null);
  const [rightPick, setRightPick] = useState<Pick>(null);
  const [matched, setMatched] = useState<Record<number, boolean>>({});
  const [mistake, setMistake] = useState(false);

  useEffect(() => {
    setRound(0);
    setStep(0);
  }, [variant.id]);

  const roundQuestions: Question[] = useMemo(() => {
    const qs = variant.questions;
    if (round === 0) return qs.slice(0, 10);
    if (round === 1) return qs.slice(10, 20);
    const first20 = qs.slice(0, 20);
    const rest = qs.slice(20);
    const picked = shuffle(first20).slice(0, Math.max(0, 10 - rest.length));
    return shuffle([...rest, ...picked]);
  }, [variant, round]);

  const stepQuestions = useMemo(
    () => roundQuestions.slice(step * PAIRS_PER_STEP, step * PAIRS_PER_STEP + PAIRS_PER_STEP),
    [roundQuestions, step],
  );

  useEffect(() => {
    setMatched({});
    setLeftPick(null);
    setRightPick(null);
    setMistake(false);
    setSeed((s) => s + 1);
  }, [round, step, variant.id]);

  const { left, right } = useMemo(() => {
    void seed;
    return {
      left: shuffle(stepQuestions),
      right: shuffle(
        stepQuestions.map((q) => ({ qid: q.id, answer: q.options[q.correct] })),
      ),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepQuestions, seed]);

  const total = stepQuestions.length;
  const doneCount = stepQuestions.filter((q) => matched[q.id]).length;
  const won = total > 0 && doneCount === total;

  useEffect(() => {
    if (!won) return;
    const timer = window.setTimeout(() => {
      if (step === 0) {
        setStep(1);
      } else if (round < 2) {
        setRound((r) => r + 1);
        setStep(0);
      } else {
        onVariantWin();
      }
    }, 1200);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);

  const tryMatch = (l: Pick, r: Pick) => {
    if (!l || !r) return;
    if (l.qid === r.qid) {
      setMatched((m) => ({ ...m, [l.qid]: true }));
    } else {
      setMistake(true);
      window.setTimeout(() => setMistake(false), 1500);
    }
    setLeftPick(null);
    setRightPick(null);
  };

  const pickLeft = (qid: number) => {
    if (matched[qid] || won) return;
    const p: Pick = { qid, side: 'left' };
    setLeftPick(p);
    if (rightPick) tryMatch(p, rightPick);
  };
  const pickRight = (qid: number) => {
    if (matched[qid] || won) return;
    const p: Pick = { qid, side: 'right' };
    setRightPick(p);
    if (leftPick) tryMatch(leftPick, p);
  };

  const replayStep = () => {
    setMatched({});
    setLeftPick(null);
    setRightPick(null);
    setMistake(false);
    setSeed((s) => s + 1);
  };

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

  const cls = (qid: number, isPicked: boolean) => {
    if (matched[qid])
      return 'bg-emerald-200 text-emerald-950 font-bold border-emerald-300';
    if (isPicked)
      return 'bg-blue-700 text-white border-blue-700';
    return 'bg-white dark:bg-[#1E293B] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-600 hover:border-blue-300';
  };

  return (
    <div className="space-y-3 pb-28 overflow-x-hidden">
      <div className="rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 p-4 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            {t.round} {round + 1}/3 · {t.step} {step + 1}/2
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.correctPairs}: {doneCount} / {total}
          </p>
        </div>
        <button
          onClick={replayStep}
          className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          aria-label={t.retake}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="w-full rounded-2xl bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div
          className="h-2 bg-emerald-400 transition-all"
          style={{ width: `${total ? (doneCount / total) * 100 : 0}%` }}
        />
      </div>

      {mistake && (
        <div className="rounded-xl bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 text-sm font-semibold p-3 flex items-center gap-2">
          <XCircle className="w-4 h-4" />
          {t.lost}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-2">
          {left.map((q) => (
            <button
              key={`l-${q.id}`}
              onClick={() => pickLeft(q.id)}
              disabled={!!matched[q.id] || won}
              className={`w-full min-h-[52px] rounded-xl border px-3 py-2.5 text-xs font-bold text-left transition-all flex items-center ${cls(
                q.id,
                leftPick?.qid === q.id,
              )}`}
            >
              <span>{extractKeyword(q.question)}</span>
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {right.map((r) => (
            <button
              key={`r-${r.qid}`}
              onClick={() => pickRight(r.qid)}
              disabled={!!matched[r.qid] || won}
              className={`w-full min-h-[52px] rounded-xl border px-3 py-2.5 text-xs font-semibold text-left transition-all flex items-center ${cls(
                r.qid,
                rightPick?.qid === r.qid,
              )}`}
            >
              <span>{stripMarkers(r.answer)}</span>
            </button>
          ))}
        </div>
      </div>

      {won && (
        <div className="rounded-2xl bg-emerald-200 text-emerald-950 p-4 text-center font-bold flex items-center justify-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          {doneCount} / {total} ✓
        </div>
      )}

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
                  r < round || (r === round && won)
                    ? 'bg-emerald-400'
                    : r === round
                      ? 'bg-blue-700'
                      : 'bg-slate-300 dark:bg-slate-600'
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
