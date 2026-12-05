import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckSquare, Square } from 'lucide-react';
import type { AppSettings } from '../types';
import { getTimeBasedGreeting } from '../utils/greetingUtils';

interface StartupScreenProps {
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  onComplete: () => void;
}

export function StartupScreen({ settings, onUpdateSettings, onComplete }: StartupScreenProps) {
  const [stage, setStage] = useState(settings.skipGreetingAnimation ? 4 : 0);
  const [logoError, setLogoError] = useState(false);

  const timeGreeting = getTimeBasedGreeting(settings.userName);

  useEffect(() => {
    if (settings.skipGreetingAnimation) {
      setStage(4);
      const quickTimer = window.setTimeout(() => {
        onComplete();
      }, 650);
      return () => window.clearTimeout(quickTimer);
    }

    const t1 = window.setTimeout(() => setStage(1), 550);
    const t2 = window.setTimeout(() => setStage(2), 1450);
    const t3 = window.setTimeout(() => setStage(3), 2350);
    const t4 = window.setTimeout(() => setStage(4), 3250);
    const tEnd = window.setTimeout(() => onComplete(), 4400);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(tEnd);
    };
  }, [settings.skipGreetingAnimation, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-slate-950 text-white">
      {/* Demon Slayer atmospheric background with calibrated dark scrim */}
      {settings.backgroundStyle === 'demon-slayer' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-700"
          style={{
            backgroundImage: `url('./assets/aistudio/IMG-20261203-WA0014_08bb3833.jpg')`,
            opacity: 0.36,
          }}
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/65 to-slate-950/90"
      />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center px-8 text-center">
        {/* Samudera Berlian Intan Corporate Logo & Title */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center gap-4"
        >
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white p-2 shadow-xl">
            {!logoError ? (
              <img
                src="./assets/aistudio/images__1__21962f59.jpeg"
                alt="Samudera Berlian Intan Logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="font-display text-lg font-bold text-sky-700">SBI</span>
            )}
          </div>
          <p className="font-display text-sm font-semibold tracking-[0.22em] text-sky-300 uppercase">
            FELIX OFFICE ASSISTANT
          </p>
        </motion.div>

        {/* Sequential Greeting Lines */}
        <div className="mt-10 min-h-[168px] space-y-4">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: stage >= 1 ? 1 : 0, y: stage >= 1 ? 0 : 12 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl text-balance"
          >
            {timeGreeting.headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: stage >= 2 ? 1 : 0, y: stage >= 2 ? 0 : 10 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="text-xl font-medium text-slate-200"
          >
            Welcome back.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: stage >= 3 ? 1 : 0, y: stage >= 3 ? 0 : 10 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="text-base text-slate-300"
          >
            Let&apos;s get things done today.
          </motion.p>
        </div>

        {/* Startup Controls & Options */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-8 flex flex-col items-center gap-5"
        >
          <button
            type="button"
            onClick={onComplete}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 cursor-pointer whitespace-nowrap"
          >
            <span>Enter Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-300">
            <button
              type="button"
              onClick={() =>
                void onUpdateSettings({ showGreetingOnStartup: !settings.showGreetingOnStartup })
              }
              className="inline-flex items-center gap-2 transition-colors hover:text-white cursor-pointer"
            >
              {settings.showGreetingOnStartup ? (
                <CheckSquare className="h-4 w-4 text-sky-400" />
              ) : (
                <Square className="h-4 w-4 text-slate-400" />
              )}
              <span>Show greeting when Windows starts</span>
            </button>

            <button
              type="button"
              onClick={() =>
                void onUpdateSettings({ skipGreetingAnimation: !settings.skipGreetingAnimation })
              }
              className="inline-flex items-center gap-2 transition-colors hover:text-white cursor-pointer"
            >
              {settings.skipGreetingAnimation ? (
                <CheckSquare className="h-4 w-4 text-sky-400" />
              ) : (
                <Square className="h-4 w-4 text-slate-400" />
              )}
              <span>Skip greeting animation</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
