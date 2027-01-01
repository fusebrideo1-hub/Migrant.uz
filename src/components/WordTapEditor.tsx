import { useMemo, useState } from 'react';
import { useT, type LangCode } from '../i18n';

type Props = {
  language: LangCode;
  text: string;
  onSave: (newText: string) => void;
  onCancel: () => void;
};

type Token = { word: string; green: boolean };

function parseTokens(text: string): Token[] {
  const tokens: Token[] = [];
  for (const part of text.split(/(\[green\].*?\[\/green\])/)) {
    const m = part.match(/^\[green\](.*?)\[\/green\]$/);
    if (m) {
      tokens.push({ word: m[1], green: true });
    } else if (part) {
      // split keeping punctuation attached: "слове," -> "слове" + ","
      const pieces = part.match(/[\p{L}\p{N}]+|\s+|[^\s\p{L}\p{N}]+/gu) ?? [];
      for (const p of pieces) {
        if (!/\s/.test(p)) tokens.push({ word: p, green: false });
      }
    }
  }
  return tokens;
}

export default function WordTapEditor({ language, text, onSave, onCancel }: Props) {
  const t = useT(language);
  const initial = useMemo(() => parseTokens(text), [text]);
  const [greens, setGreens] = useState<boolean[]>(initial.map((tk) => tk.green));

  const toggle = (i: number) => {
    setGreens((g) => {
      const next = [...g];
      next[i] = !next[i];
      return next;
    });
  };

  const save = () => {
    let out = '';
    let buf = '';
    const flush = () => {
      if (buf) {
        out += `[green]${buf}[/green]`;
        buf = '';
      }
    };
    initial.forEach((tk, i) => {
      if (greens[i]) {
        buf += tk.word;
      } else {
        flush();
        out += tk.word;
      }
    });
    flush();
    onSave(out);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-600 p-3 space-y-3 bg-slate-50 dark:bg-slate-700">
      <div className="flex flex-wrap gap-1.5">
        {initial.map((tk, i) =>
          /^\s+$/.test(tk.word) ? (
            <span key={i} className="w-1" />
          ) : greens[i] ? (
            <button
              key={i}
              onClick={() => toggle(i)}
              className="px-2.5 py-1 rounded-lg text-sm bg-emerald-500 text-white font-bold shadow-sm"
            >
              {tk.word}
            </button>
          ) : (
            <button
              key={i}
              onClick={() => toggle(i)}
              className={`px-2.5 py-1 rounded-lg text-sm border transition-colors ${
                /^\p{P}|\p{P}$/u.test(tk.word)
                  ? 'border-transparent text-slate-400 dark:text-slate-500'
                  : 'bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:border-emerald-400'
              }`}
            >
              {tk.word}
            </button>
          ),
        )}
      </div>

      <p className="text-xs font-medium text-slate-600 dark:text-slate-300 bg-blue-50 dark:bg-slate-600 rounded-lg px-3 py-2 leading-relaxed">
        {t.tapHighlightHint}
      </p>

      <div className="flex gap-2">
        <button
          onClick={save}
          className="flex-1 bg-blue-700 text-white text-sm font-semibold rounded-lg py-2 hover:bg-blue-800 transition-colors"
        >
          {t.saveChanges}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 text-sm font-semibold rounded-lg py-2 hover:bg-slate-50 transition-colors"
        >
          {t.cancel}
        </button>
      </div>
    </div>
  );
}
