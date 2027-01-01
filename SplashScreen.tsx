import { useEffect, useState } from 'react';
import Logo from './Logo';

type Props = {
  firstName: string;
  onDone: () => void;
};

export default function SplashScreen({ firstName, onDone }: Props) {
  const [leaving, setLeaving] = useState(false);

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
        Xush kelibsiz, {firstName}!
      </h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 text-center leading-relaxed max-w-xs">
        Biz bilan ekanligingizdan xursandmiz. Siz buni albatta uddalaysiz!
      </p>
    </div>
  );
}
