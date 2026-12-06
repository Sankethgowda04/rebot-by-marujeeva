import React from 'react';
import { BellRing, Clock, PlusCircle, X } from 'lucide-react';
import { useReBot } from '../context/ReBotContext';

function formatCountdown(totalSecs: number) {
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const SessionTimerBanner: React.FC = () => {
  const {
    activeSession,
    remainingSeconds,
    sessionAlert,
    dismissSessionAlert,
    extendMachineSession,
    releaseMachineSession,
  } = useReBot();

  if (!activeSession && !sessionAlert) return null;

  const isWarning = activeSession && remainingSeconds <= 30;
  const canExtend =
    activeSession && activeSession.extensionsUsed < activeSession.maxExtensions;

  return (
    <div className="max-w-6xl mx-auto px-4 pt-4 space-y-2">
      {sessionAlert && (
        <div className="rounded-[18px] bg-[#34C759]/12 dark:bg-[#30D158]/16 border border-[#34C759]/30 px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-medium text-[#248A3D] dark:text-[#30D158]">
          <span className="flex items-center gap-2">
            <BellRing className="w-4 h-4 shrink-0" />
            {sessionAlert}
          </span>
          <button type="button" onClick={dismissSessionAlert} aria-label="Dismiss notification">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {activeSession && (
        <div
          className={`rounded-[18px] border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs ${
            isWarning
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border-black/[0.12] dark:border-white/10 text-[#1C1C1E] dark:text-[#F6F7F5]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Clock className={`w-4 h-4 ${isWarning ? 'text-amber-700' : 'text-[#248A3D]'}`} />
            <div>
              <span className="font-semibold">
                Linked to {activeSession.machineName} ({activeSession.qrCodeValue})
              </span>
              <span className="ml-2 font-mono font-bold">
                {formatCountdown(remainingSeconds)} left
              </span>
              {isWarning && (
                <span className="ml-2 font-semibold text-amber-800">
                  · Under 30s remaining!
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canExtend && (
              <button
                type="button"
                onClick={extendMachineSession}
                className="inline-flex items-center gap-1 rounded-xl bg-[#34C759] px-3 py-1.5 text-xs font-medium text-white hover:opacity-95"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Extend +60s ({activeSession.maxExtensions - activeSession.extensionsUsed} left)
              </button>
            )}
            <button
              type="button"
              onClick={releaseMachineSession}
              className="rounded-xl border border-black/[0.12] dark:border-white/15 px-2.5 py-1.5 text-xs text-[#6E6E73] dark:text-[#98989D] hover:text-[#1C1C1E] dark:hover:text-white"
            >
              Unlink
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
