import React, { useEffect, useState } from 'react';
import { X, Volume2, VolumeX, Sparkles, Play, Pause } from 'lucide-react';

interface VideoPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCustomizeClick: () => void;
  childName?: string;
}

export const VideoPreviewModal: React.FC<VideoPreviewModalProps> = ({
  isOpen,
  onClose,
  onCustomizeClick,
  childName,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  const displayChild = childName?.trim() ? childName.trim() : 'Lucas';

  useEffect(() => {
    if (!isOpen) {
      setProgress(0);
      setIsPlaying(true);
      return;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isPlaying) return;
    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 1.25));
    }, 150);
    return () => clearInterval(interval);
  }, [isOpen, isPlaying]);

  if (!isOpen) return null;

  const getSubtitle = () => {
    if (progress < 32) {
      return `“Ho, ho, ho! Olá, ${displayChild}! Aqui é o Papai Noel falando direto da minha oficina no Polo Norte...”`;
    }
    if (progress < 68) {
      return `“Acabei de abrir o meu Livro Mágico e vi que você se comportou super bem este ano!”`;
    }
    return `“Continue assim, ${displayChild}! Estou preparando um Natal muito especial para você e sua família!”`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Prévia do Vídeo do Papai Noel"
    >
      <div className="relative w-full max-w-[340px] rounded-3xl bg-[#1E293B] p-2 shadow-2xl border border-[#F59E0B]/40">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar prévia do vídeo"
          className="absolute -top-3 -right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#B91C1C] text-white shadow-lg hover:bg-[#991B1B] transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* 9:16 Vertical Video Frame */}
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-slate-900">
          <img
            src="./santa-preview.jpg"
            alt="Papai Noel 3D na Oficina do Polo Norte"
            className={`h-full w-full object-cover transition-transform duration-700 ${
              isPlaying ? 'scale-105' : 'scale-100'
            }`}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/40" />

          {/* Top Controls */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-[#F59E0B] border border-white/10">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Exemplo Real 3D
            </span>

            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              aria-label={isMuted ? 'Ativar som' : 'Silenciar'}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md hover:bg-black/75 transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Center Play/Pause Tap Target */}
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
            className="absolute inset-0 flex items-center justify-center cursor-pointer group"
          >
            {!isPlaying && (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-[#B91C1C] shadow-xl transition-transform group-hover:scale-110">
                <Play className="h-7 w-7 fill-current ml-1" />
              </div>
            )}
          </button>

          {/* Animated Subtitles + Progress */}
          <div className="absolute bottom-3 left-3 right-3 space-y-2.5">
            <div className="rounded-xl bg-black/70 backdrop-blur-md p-3 border border-white/10">
              <p className="text-center text-xs sm:text-sm font-medium leading-relaxed text-white">
                {getSubtitle()}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className="text-white/90 hover:text-white cursor-pointer"
                aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4 fill-current" />
                )}
              </button>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25">
                <div
                  className="h-full rounded-full bg-[#F59E0B] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-[10px] font-medium text-white/80 tabular-nums">
                0:{String(Math.floor((progress / 100) * 35)).padStart(2, '0')} / 0:35
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onCustomizeClick();
          }}
          className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#15803D] py-3.5 text-sm font-bold text-white shadow-lg hover:bg-[#166534] transition-colors cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          Quero Personalizar com o Nome do Meu Filho
        </button>
      </div>
    </div>
  );
};
