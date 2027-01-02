import { useEffect, useState } from 'react';
import Logo from './Logo';
import type { LangCode } from '../i18n';

type Props = {
  firstName: string;
  language?: LangCode;
  onDone: () => void;
};

const WELCOME_MESSAGES: Record<LangCode, { title: (name: string) => string; sub: string }> = {
  uz: {
    title: (name) => `Xush kelibsiz, ${name}!`,
    sub: 'Biz bilan ekanligingizdan xursandmiz. Siz buni albatta uddalaysiz!',
  },
  ru: {
    title: (name) => `Добро пожаловать, ${name}!`,
    sub: 'Мы рады, что вы с нами. У вас обязательно всё получится!',
  },
  tg: {
    title: (name) => `Хуш омадед, ${name}!`,
    sub: 'Мо шодем, ки шумо бо мо ҳастед. Шумо ҳатман аз уҳдааш мебароед!',
  },
  ky: {
    title: (name) => `Кош келиңиз, ${name}!`,
    sub: 'Биз менен экениңизге кубанычтабыз. Сиз муну сөзсүз ишке ашырасыз!',
  },
  kk: {
    title: (name) => `Қош келдіңіз, ${name}!`,
    sub: 'Бізбен бірге болғаныңызға қуаныштымыз. Сіз мұны міндетті түрде орындайсыз!',
  },
  hi: {
    title: (name) => `स्वागत है, ${name}!`,
    sub: 'हमें खुशी है कि आप हमारे साथ हैं। आप इसे ज़रूर कर दिखाएंगे!',
  },
};

function detectLang(propLang?: LangCode): LangCode {
  if (propLang && WELCOME_MESSAGES[propLang]) return propLang;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      const raw = localStorage.getItem(key) || '';
      if ((raw.startsWith('"') && raw.endsWith('"')) || raw.length === 2) {
        const val = raw.replace(/"/g, '') as LangCode;
        if (WELCOME_MESSAGES[val]) return val;
      }
      if (raw.startsWith('{')) {
        const obj = JSON.parse(raw);
        if (obj?.language && WELCOME_MESSAGES[obj.language as LangCode]) {
          return obj.language as LangCode;
        }
      }
    }
  } catch {
    /* ignore */
  }
  return 'uz';
}
export default function SplashScreen({ firstName, language, onDone }: Props) {
  const [leaving, setLeaving] = useState(false);
  const activeLang = detectLang(language);
  const msg = WELCOME_MESSAGES[activeLang] ?? WELCOME_MESSAGES.uz;

  useEffect(() => {
    const t1 = window.setTimeout(() => setLeaving(true), 2300);
    const t2 = window.setTimeout(() => {
      try {
        onDone();
      } catch {
        /* never block the splash from dismissing */
      }
    }, 2800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#F1F5F9] dark:bg-[#0F172A] flex flex-col items-center justify-center px-6 transition-opacity duration-500 ${
        leaving ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <Logo size={120} />
      <h1 className="mt-8 text-2xl font-bold text-slate-900 dark:text-slate-100 text-center">
        {msg.title(firstName)}
      </h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 text-center leading-relaxed max-w-xs">
        {msg.sub}
      </p>
    </div>
  );
}
