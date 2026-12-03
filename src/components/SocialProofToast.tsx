import React, { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { SOCIAL_PROOF_NOTIFICATIONS } from '../data/croCopy';

interface SocialProofToastProps {
  hidden?: boolean;
}

export const SocialProofToast: React.FC<SocialProofToastProps> = ({
  hidden = false,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (dismissed || hidden || SOCIAL_PROOF_NOTIFICATIONS.length <= 1) {
      return;
    }

    let fadeTimeout: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      setIsTransitioning(true);
      fadeTimeout = setTimeout(() => {
        setCurrentIndex(
          (prev) => (prev + 1) % SOCIAL_PROOF_NOTIFICATIONS.length,
        );
        setIsTransitioning(false);
      }, 250);
    }, 7000);

    return () => {
      clearInterval(interval);
      if (fadeTimeout) clearTimeout(fadeTimeout);
    };
  }, [dismissed, hidden]);

  if (dismissed || hidden || SOCIAL_PROOF_NOTIFICATIONS.length === 0) {
    return null;
  }

  const current = SOCIAL_PROOF_NOTIFICATIONS[currentIndex];

  return (
    <aside
      aria-label="Notificação de pedido recente"
      aria-live="polite"
      className={`fixed bottom-20 left-3 sm:bottom-5 sm:left-5 z-30 max-w-xs w-[calc(100vw-1.5rem)] sm:w-auto transition-all duration-300 ${
        isTransitioning ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
      }`}
    >
      <div className="relative flex items-start gap-3 rounded-2xl bg-white/95 backdrop-blur-md p-3.5 pr-9 shadow-[0_12px_32px_-8px_rgba(30,41,59,0.18)] border border-[#F59E0B]/45 ring-1 ring-[#15803D]/15">
        <div
          aria-hidden="true"
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 via-[#FFFDF9] to-amber-50 border border-[#15803D]/20 text-[#15803D]"
        >
          <CheckCircle2 className="h-5 w-5" />
          <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#B91C1C] text-[9px] text-white shadow-xs">
            🎄
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-[#1E293B] leading-snug">
            {current.parentName}{' '}
            <span className="font-medium text-slate-500">({current.city})</span>
          </p>
          <p className="mt-0.5 text-xs text-slate-600 leading-snug">
            Garantiu o{' '}
            <strong className="font-bold text-[#B91C1C]">
              {current.packageName}
            </strong>{' '}
            para{' '}
            <strong className="font-bold text-[#1E293B]">
              {current.childName}
            </strong>
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#15803D]">
            <Sparkles className="h-3 w-3 shrink-0 text-[#D97706]" />
            <span>Pedido verificado</span>
            <span aria-hidden="true" className="text-slate-300">
              •
            </span>
            <span className="text-slate-500 font-medium">{current.timeAgo}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Fechar notificação"
          className="absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
};
