import React, { useState } from 'react';
import {
  Check,
  Copy,
  Clock,
  ShieldCheck,
  X,
  MessageCircle,
  Sparkles,
  Receipt,
  ScrollText,
} from 'lucide-react';
import type { CheckoutFormData, CheckoutSubmissionResult } from '../types';
import { generatePixPayload } from '../services/checkoutService';

interface PixModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderData: CheckoutFormData | null;
  pixCode?: string;
  submissionResult?: CheckoutSubmissionResult | null;
  onOpenCertificateModal?: () => void;
}

export const PixModal: React.FC<PixModalProps> = ({
  isOpen,
  onClose,
  orderData,
  pixCode,
  submissionResult,
  onOpenCertificateModal,
}) => {
  const [copiedForCode, setCopiedForCode] = useState<string | null>(null);

  if (!isOpen || !orderData) return null;

  const pedidoId =
    submissionResult?.pedido_id?.trim() ||
    orderData.pedido_id?.trim() ||
    'NOEL-2026-PIX';

  const resolvedPixCode =
    pixCode?.trim() ||
    submissionResult?.pix_copia_e_cola?.trim() ||
    generatePixPayload({ ...orderData, pedido_id: pedidoId });

  const copied = copiedForCode === resolvedPixCode;

  const handleClose = () => {
    setCopiedForCode(null);
    onClose();
  };

  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(resolvedPixCode);
      setCopiedForCode(resolvedPixCode);
      setTimeout(() => setCopiedForCode(null), 3000);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = resolvedPixCode;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        // Fallback silencioso
      }
      setCopiedForCode(resolvedPixCode);
      setTimeout(() => setCopiedForCode(null), 3000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Pagamento via Pix"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-[#FFFDF9] p-6 shadow-2xl border border-[#D97706]/30 my-auto">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Fechar janela do Pix"
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Status Header */}
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1.5 text-xs font-bold text-[#D97706] border border-amber-300/70">
            <Clock className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '4s' }} />
            Aguardando pagamento...
          </div>

          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700 border border-slate-200">
            <Receipt className="h-3.5 w-3.5 text-[#D97706]" />
            <span>Pedido:</span>
            <span className="font-mono text-[#B91C1C] tracking-wide">
              {pedidoId}
            </span>
          </div>

          <h3 className="mt-3 font-display text-2xl font-bold text-[#1E293B]">
            Quase lá! Pague com Pix
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Assim que o Pix for confirmado, enviaremos o vídeo de{' '}
            <strong className="text-[#B91C1C]">{orderData.nome_crianca}</strong>{' '}
            para o WhatsApp{' '}
            <strong className="text-[#1E293B]">
              {orderData.whatsapp_responsavel}
            </strong>
            .
          </p>
        </div>

        {/* Order Value */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-amber-50/70 px-4 py-3 border border-[#D97706]/25">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              Pacote {orderData.pacote_selecionado} • {pedidoId}
            </p>
            <p className="text-sm font-bold text-[#1E293B]">
              Vídeo Personalizado do Papai Noel
            </p>
            {orderData.order_bump_ativo && (
              <p className="mt-0.5 text-[11px] font-semibold text-[#15803D]">
                + Carta Oficial (PDF) &amp; Áudio Surpresa
              </p>
            )}
          </div>
          <span className="shrink-0 font-display text-xl font-extrabold text-[#15803D] tabular-nums">
            R$ {orderData.valor_total.toFixed(2).replace('.', ',')}
          </span>
        </div>

        {/* QR Code */}
        <div className="mt-5 flex flex-col items-center">
          <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200">
            {/* Crisp SVG QR Code pattern */}
            <svg
              viewBox="0 0 120 120"
              className="h-44 w-44 text-[#1E293B]"
              aria-label="QR Code Pix"
            >
              <rect width="120" height="120" fill="#FFFFFF" />
              {/* Top-left finder */}
              <rect x="8" y="8" width="30" height="30" rx="3" fill="currentColor" />
              <rect x="13" y="13" width="20" height="20" rx="1.5" fill="#FFFFFF" />
              <rect x="18" y="18" width="10" height="10" rx="1" fill="currentColor" />
              {/* Top-right finder */}
              <rect x="82" y="8" width="30" height="30" rx="3" fill="currentColor" />
              <rect x="87" y="13" width="20" height="20" rx="1.5" fill="#FFFFFF" />
              <rect x="92" y="18" width="10" height="10" rx="1" fill="currentColor" />
              {/* Bottom-left finder */}
              <rect x="8" y="82" width="30" height="30" rx="3" fill="currentColor" />
              <rect x="13" y="87" width="20" height="20" rx="1.5" fill="#FFFFFF" />
              <rect x="18" y="92" width="10" height="10" rx="1" fill="currentColor" />
              {/* Data modules */}
              <rect x="46" y="10" width="6" height="6" fill="currentColor" />
              <rect x="58" y="10" width="6" height="6" fill="currentColor" />
              <rect x="70" y="10" width="6" height="6" fill="currentColor" />
              <rect x="46" y="22" width="12" height="6" fill="currentColor" />
              <rect x="64" y="22" width="6" height="12" fill="currentColor" />
              <rect x="46" y="34" width="6" height="6" fill="currentColor" />
              <rect x="10" y="46" width="6" height="12" fill="currentColor" />
              <rect x="22" y="46" width="12" height="6" fill="currentColor" />
              <rect x="40" y="46" width="12" height="12" fill="#B91C1C" />
              <rect x="58" y="46" width="6" height="6" fill="currentColor" />
              <rect x="70" y="46" width="18" height="6" fill="currentColor" />
              <rect x="94" y="46" width="18" height="6" fill="currentColor" />
              <rect x="10" y="64" width="12" height="6" fill="currentColor" />
              <rect x="28" y="58" width="6" height="18" fill="currentColor" />
              <rect x="40" y="64" width="6" height="12" fill="currentColor" />
              <rect x="52" y="58" width="18" height="6" fill="currentColor" />
              <rect x="64" y="70" width="12" height="6" fill="currentColor" />
              <rect x="82" y="58" width="6" height="18" fill="currentColor" />
              <rect x="94" y="64" width="12" height="12" fill="currentColor" />
              <rect x="46" y="82" width="12" height="6" fill="currentColor" />
              <rect x="64" y="82" width="6" height="12" fill="currentColor" />
              <rect x="76" y="82" width="12" height="6" fill="currentColor" />
              <rect x="94" y="82" width="18" height="6" fill="currentColor" />
              <rect x="46" y="94" width="6" height="18" fill="currentColor" />
              <rect x="58" y="100" width="18" height="6" fill="currentColor" />
              <rect x="82" y="94" width="12" height="12" fill="currentColor" />
              <rect x="100" y="94" width="12" height="18" fill="currentColor" />
            </svg>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Escaneie o QR Code no aplicativo do seu banco
          </p>
        </div>

        {/* Copy Pix Code */}
        <div className="mt-4">
          <div className="rounded-xl bg-slate-100 px-3 py-2 text-[11px] font-mono text-slate-700 truncate select-all border border-slate-200">
            {resolvedPixCode}
          </div>
          <button
            type="button"
            onClick={handleCopyPix}
            className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white shadow-md transition-all cursor-pointer ${
              copied
                ? 'bg-[#15803D]'
                : 'bg-[#15803D] hover:bg-[#166534] active:scale-[0.99]'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Código Pix Copiado!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copiar Código Pix
              </>
            )}
          </button>

          {onOpenCertificateModal && (
            <button
              type="button"
              onClick={onOpenCertificateModal}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D97706]/45 bg-amber-50/75 py-2.5 px-3 text-xs sm:text-sm font-bold text-[#B45309] hover:bg-amber-100/80 transition-colors cursor-pointer"
            >
              <ScrollText className="h-4 w-4 shrink-0" />
              Visualizar / Baixar Certificado &amp; Carta (PDF)
            </button>
          )}
        </div>

        {/* Delivery & Security Note */}
        <div className="mt-4 space-y-2 rounded-2xl bg-emerald-50/70 p-3.5 border border-emerald-200/80 text-xs text-slate-700">
          <div className="flex items-center gap-2 font-semibold text-[#15803D]">
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>Entrega automática no WhatsApp em até 15 minutos</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#D97706]" />
            <span>Ambiente criptografado • Garantia de 7 dias</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Sparkles className="h-4 w-4 shrink-0 text-[#B91C1C]" />
            <span>Não feche seu WhatsApp após pagar!</span>
          </div>
        </div>
      </div>
    </div>
  );
};
