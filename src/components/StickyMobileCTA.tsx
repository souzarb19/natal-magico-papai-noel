import React from 'react';

interface StickyMobileCTAProps {
  priceFormatted: string;
  packageName?: string;
  onCtaClick: () => void;
  hidden?: boolean;
}

export const StickyMobileCTA: React.FC<StickyMobileCTAProps> = ({
  priceFormatted,
  packageName,
  onCtaClick,
  hidden = false,
}) => {
  if (hidden) return null;

  return (
    <div
      role="region"
      aria-label="Ação rápida para personalizar vídeo"
      className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFDF9]/95 backdrop-blur-md border-t border-amber-200/90 shadow-[0_-8px_24px_-6px_rgba(30,41,59,0.14)] px-3.5 py-2.5"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#D97706] truncate">
            {packageName || 'Vídeo 3D do Noel'}
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-[11px] font-medium text-slate-500">
              Total:
            </span>
            <span className="font-display text-lg font-extrabold text-[#B91C1C] leading-tight tabular-nums">
              {priceFormatted}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onCtaClick}
          className="shrink-0 inline-flex items-center justify-center rounded-xl bg-[#15803D] px-4 py-3 text-xs font-extrabold text-white shadow-lg hover:bg-[#166534] active:scale-[0.98] transition-all cursor-pointer"
        >
          Personalizar Vídeo Agora ✨
        </button>
      </div>
    </div>
  );
};
