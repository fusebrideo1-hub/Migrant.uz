import { Component, useEffect, useState, type ReactNode } from 'react';
import BottomAd from '@/components/BottomAd';
import SplashScreen from '@/components/SplashScreen';
import HomeScreen from '@/views/HomeScreen';
import OnboardingScreen from '@/views/OnboardingScreen';
import VideoGuideScreen from '@/views/VideoGuideScreen';
import ShpargalkaScreen from '@/views/ShpargalkaScreen';
import PracticeScreen from '@/views/PracticeScreen';
import ExamScreen from '@/views/ExamScreen';
import SettingsScreen from '@/views/SettingsScreen';
import type { Question } from '@/data/questions';
import type { Profile, View, LangCode, Theme } from '@/types';

type Stored = Profile & { language: LangCode; theme: Theme };

const PROFILE_KEY = 'patent_profile';
const SAVED_KEY = 'patent_saved';

function storageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode / sandboxed frame) */
  }
}

function storageRemove(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

function loadProfile(): Stored | null {
  try {
    const raw = storageGet(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Stored> | null;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.firstName !== 'string') {
      return null;
    }
    return {
      firstName: parsed.firstName,
      lastName: typeof parsed.lastName === 'string' ? parsed.lastName : '',
      age: typeof parsed.age === 'string' ? parsed.age : '',
      language: parsed.language ?? 'uz',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return null;
  }
}

function loadSaved(): Record<string, boolean> {
  try {
    const parsed = JSON.parse(storageGet(SAVED_KEY) ?? '{}');
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, boolean>;
  } catch {
    return {};
  }
}

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-6">
          <div className="max-w-sm rounded-2xl bg-white shadow-sm border border-slate-100 p-6 text-center">
            <h1 className="font-bold text-slate-900">Patent Imtihoni 2026</h1>
            <p className="mt-2 text-sm text-slate-500">
              Ilova yuklanmadi. Sahifani yangilab ko‘ring.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 bg-blue-700 text-white font-bold rounded-xl px-6 py-3"
            >
              Yangilash
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [profile, setProfile] = useState<Stored | null>(loadProfile);
  const [saved, setSaved] = useState<Record<string, boolean>>(loadSaved);
  const [edits, setEdits] = useState<Record<string, Question>>({});
  const [view, setView] = useState<View>('home');
  const [showSplash, setShowSplash] = useState(!!profile);

  const language = profile?.language ?? 'uz';
  const theme = profile?.theme ?? 'light';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    storageSet(SAVED_KEY, JSON.stringify(saved));
  }, [saved]);

  const persist = (p: Stored) => {
    setProfile(p);
    storageSet(PROFILE_KEY, JSON.stringify(p));
  };

  const handleRegister = (p: Profile, lang: LangCode, th: Theme) => {
    persist({ ...p, language: lang, theme: th });
    setShowSplash(true);
  };

  const resetProgress = () => {
    storageRemove(PROFILE_KEY);
    storageRemove(SAVED_KEY);
    setSaved({});
    setEdits({});
    setProfile(null);
    setView('home');
    setShowSplash(false);
  };

  if (!profile) {
    return (
      <OnboardingScreen
        onContinue={handleRegister}
        language={language}
        theme={theme}
      />
    );
  }

  if (showSplash) {
    return (
      <ErrorBoundary>
        <SplashScreen
          firstName={profile.firstName}
          onDone={() => setShowSplash(false)}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#0F172A] flex flex-col transition-colors">
      <main className="flex-1 max-w-md w-full mx-auto px-4 pt-6 pb-2">
        {view === 'home' && (
          <HomeScreen
            profile={profile}
            language={language}
            onNavigate={setView}
            onOpenSettings={() => setView('settings')}
          />
        )}
        {view === 'video' && (
          <VideoGuideScreen language={language} onBack={() => setView('home')} />
        )}
        {view === 'shpargalka' && (
          <ShpargalkaScreen language={language} onBack={() => setView('home')} />
        )}
        {view === 'practice' && (
          <PracticeScreen
            language={language}
            onBack={() => setView('home')}
            saved={saved}
            onToggleSave={(key) => setSaved((s) => ({ ...s, [key]: !s[key] }))}
            onEdit={(key, q) => setEdits((e) => ({ ...e, [key]: q }))}
          />
        )}
        {view === 'exam' && (
          <ExamScreen language={language} onBack={() => setView('home')} />
        )}
        {view === 'settings' && (
          <SettingsScreen
            profile={profile}
            language={language}
            theme={theme}
            onBack={() => setView('home')}
            onChangeLanguage={(l) => persist({ ...profile, language: l })}
            onToggleTheme={() =>
              persist({ ...profile, theme: theme === 'light' ? 'dark' : 'light' })
            }
            onUpdateProfile={(p) => persist({ ...profile, ...p })}
            onResetProgress={resetProgress}
          />
        )}
      </main>
      {view !== 'settings' && (
        <div className="max-w-md w-full mx-auto">
          <BottomAd />
        </div>
      )}
      </div>
    </ErrorBoundary>
  );
}
