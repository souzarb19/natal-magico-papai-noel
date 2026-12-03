import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Play,
  Star,
  Check,
  ShieldCheck,
  Lock,
  MessageCircle,
  Upload,
  Image as ImageIcon,
  X,
  ChevronDown,
  Gift,
  Wand2,
  QrCode,
  CreditCard,
  Award,
  Heart,
  CheckCircle2,
  AlertCircle,
  Clock,
  BookOpen,
  Film,
  Mic,
  ArrowRight,
  ScrollText,
  Printer,
  Mail,
} from 'lucide-react';
import {
  PACKAGES,
  SUGESTOES_ELOGIO,
  DEPOIMENTOS,
  FAQ_ITEMS,
} from './data/packages';
import { ORDER_BUMP_OFFER, URGENCY_COPY } from './data/croCopy';
import {
  submitOrderToWebhook,
  generatePixPayload,
  getUtmParams,
  generateOrderId,
} from './services/checkoutService';
import {
  printOrSaveAsPdf,
  type OfficialDocumentType,
} from './services/certificateService';
import type {
  CheckoutFormData,
  CheckoutSubmissionResult,
  PackageId,
  PaymentMethod,
} from './types';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { VideoPreviewModal } from './components/VideoPreviewModal';
import { PixModal } from './components/PixModal';
import { SocialProofToast } from './components/SocialProofToast';
import { StickyMobileCTA } from './components/StickyMobileCTA';
import { CertificateGeneratorModal } from './components/CertificateGeneratorModal';

function formatWhatsAppMask(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const FAMILY_AVATARS = [
  { initials: 'CF', bg: 'from-[#B91C1C] to-[#991B1B]' },
  { initials: 'RO', bg: 'from-[#15803D] to-[#166534]' },
  { initials: 'JC', bg: 'from-[#D97706] to-[#B45309]' },
  { initials: 'MA', bg: 'from-[#991B1B] to-[#D97706]' },
];

export function App() {
  const [selectedPackageId, setSelectedPackageId] = useState<PackageId>('Magico');
  const [nomeResponsavel, setNomeResponsavel] = useState('');
  const [whatsappResponsavel, setWhatsappResponsavel] = useState('');
  const [nomeCrianca, setNomeCrianca] = useState('');
  const [pronuncia, setPronuncia] = useState('');
  const [elogio, setElogio] = useState('');
  const [fotoCrianca, setFotoCrianca] = useState<string | null>(null);
  const [fotoNomeArquivo, setFotoNomeArquivo] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [orderBumpActive, setOrderBumpActive] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isPixModalOpen, setIsPixModalOpen] = useState(false);
  const [isCertificateModalOpen, setIsCertificateModalOpen] = useState(false);
  const [certificateModalTab, setCertificateModalTab] =
    useState<OfficialDocumentType>('certificate');
  const [submittedOrder, setSubmittedOrder] = useState<CheckoutFormData | null>(null);
  const [submissionResult, setSubmissionResult] =
    useState<CheckoutSubmissionResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckoutVisible, setIsCheckoutVisible] = useState(false);
  const [hasScrolledPastHero, setHasScrolledPastHero] = useState(false);
  const [cardSuccess, setCardSuccess] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string>('faq-1');

  const openCertificateModal = (tab: OfficialDocumentType = 'certificate') => {
    setCertificateModalTab(tab);
    setIsCertificateModalOpen(true);
  };

  const howItWorksRef = useRef<HTMLElement | null>(null);
  const testimonialsRef = useRef<HTMLElement | null>(null);
  const packagesRef = useRef<HTMLElement | null>(null);
  const checkoutRef = useRef<HTMLElement | null>(null);

  const selectedPackage =
    PACKAGES.find((pkg) => pkg.id === selectedPackageId) ?? PACKAGES[1];

  const orderBumpValue = orderBumpActive ? ORDER_BUMP_OFFER.price : 0;
  const finalTotal =
    Math.round((selectedPackage.price + orderBumpValue) * 100) / 100;
  const finalTotalFormatted = `R$ ${finalTotal.toFixed(2).replace('.', ',')}`;

  const showPhotoUpload =
    selectedPackageId === 'Magico' || selectedPackageId === 'Irmaos';

  useEffect(() => {
    const onScroll = () => {
      setHasScrolledPastHero(window.scrollY > 260);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = checkoutRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsCheckoutVisible(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectPackage = (pkgId: PackageId, shouldScroll = true) => {
    setSelectedPackageId(pkgId);
    setCardSuccess(false);
    if (pkgId === 'Basico') {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next.foto_crianca;
        return next;
      });
    }
    if (shouldScroll) {
      scrollToSection(checkoutRef);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFotoNomeArquivo(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setFotoCrianca(reader.result);
        setFormErrors((prev) => {
          const next = { ...prev };
          delete next.foto_crianca;
          return next;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!nomeResponsavel.trim()) {
      errors.nome_responsavel = 'Informe o seu nome para identificarmos o pedido.';
    }
    const whatsappDigits = whatsappResponsavel.replace(/\D/g, '');
    if (whatsappDigits.length < 10) {
      errors.whatsapp_responsavel =
        'Informe um WhatsApp válido com DDD para enviarmos o vídeo.';
    }
    if (!nomeCrianca.trim()) {
      errors.nome_crianca = 'Informe o nome da criança que o Papai Noel vai chamar.';
    }
    if (!elogio.trim()) {
      errors.elogio = 'Escreva ou escolha um elogio especial para a criança.';
    }

    if (paymentMethod === 'cartao') {
      if (cardNumber.replace(/\D/g, '').length < 16) {
        errors.cardNumber = 'Número do cartão incompleto.';
      }
      if (!cardName.trim()) {
        errors.cardName = 'Informe o nome impresso no cartão.';
      }
      if (cardExpiry.length < 5) {
        errors.cardExpiry = 'Validade inválida.';
      }
      if (cardCvv.length < 3) {
        errors.cardCvv = 'CVV inválido.';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Função preparada para envio dos dados estruturados ao Webhook do n8n.
   * Delega o envio para `submitOrderToWebhook` (via VITE_N8N_WEBHOOK_URL) ou
   * pelo endpoint direto comentado: https://SEU-WEBHOOK-N8N.COM/webhook/pedido-natal
   */
  const handleCheckoutSubmit = async (
    formData: CheckoutFormData,
  ): Promise<CheckoutSubmissionResult> => {
    console.log('Pedido pronto para envio ao Webhook n8n:', formData);

    // =========================================================================
    // INTEGRAÇÃO N8N:
    // Configure VITE_N8N_WEBHOOK_URL no .env ou substitua diretamente em
    // checkoutService.ts por https://SEU-WEBHOOK-N8N.COM/webhook/pedido-natal
    // =========================================================================
    return await submitOrderToWebhook(formData);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !validateForm()) return;

    setIsSubmitting(true);
    try {
      const utms = getUtmParams();
      const pedidoId = generateOrderId();

      const payload: CheckoutFormData = {
        pacote_selecionado: selectedPackageId,
        valor_total: finalTotal,
        nome_responsavel: nomeResponsavel.trim(),
        whatsapp_responsavel: whatsappResponsavel.trim(),
        nome_crianca: nomeCrianca.trim(),
        pronuncia: pronuncia.trim() || undefined,
        elogio: elogio.trim(),
        foto_crianca: showPhotoUpload ? fotoCrianca : null,
        foto_nome_arquivo: showPhotoUpload ? fotoNomeArquivo : null,
        metodo_pagamento: paymentMethod,
        criado_em: new Date().toISOString(),
        order_bump_ativo: orderBumpActive,
        valor_order_bump: orderBumpActive ? ORDER_BUMP_OFFER.price : 0,
        pedido_id: pedidoId,
        utm_source: utms.utm_source,
        utm_medium: utms.utm_medium,
        utm_campaign: utms.utm_campaign,
      };

      const result = await handleCheckoutSubmit(payload);
      setSubmittedOrder(payload);
      setSubmissionResult(result);

      if (paymentMethod === 'pix') {
        setIsPixModalOpen(true);
      } else {
        setCardSuccess(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewChildName = nomeCrianca.trim() || 'Cauã';
  const previewPraise = elogio.trim() || 'ajudou muito a mamãe e brilhou este ano';

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#1E293B] flex flex-col pb-20 sm:pb-0">
      {/* 1. BARRA DE URGÊNCIA NO TOPO */}
      <div className="sticky top-0 z-40">
        <div className="bg-gradient-to-r from-[#7F1D1D] via-[#B91C1C] to-[#7F1D1D] text-white px-3 py-2 text-center shadow-md border-b border-[#F59E0B]/40">
          <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium tracking-wide">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#FCD34D] border border-[#F59E0B]/35">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Lote Expresso Ativo
            </span>
            <p className="leading-snug">
              🎄 Edição de Natal 2026: Receba o vídeo personalizado no seu WhatsApp
              em até{' '}
              <span className="underline decoration-[#F59E0B] decoration-2 underline-offset-2 font-extrabold text-[#FEF3C7]">
                15 minutos!
              </span>
            </p>
          </div>
        </div>

        {/* Navbar Glassmorphic */}
        <nav
          aria-label="Navegação principal"
          className="bg-[#FFFDF9]/85 backdrop-blur-md border-b border-amber-200/60"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
            <a
              href="#topo"
              className="flex items-center gap-2.5 font-display text-base sm:text-lg font-extrabold text-[#1E293B] tracking-tight"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#B91C1C] to-[#7F1D1D] text-white shadow-sm border border-[#F59E0B]/40 text-sm">
                🎅
              </span>
              <span>
                Polo Norte <span className="text-[#B91C1C]">3D</span>
              </span>
            </a>

            <div className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
              <button
                type="button"
                onClick={() => scrollToSection(howItWorksRef)}
                className="hover:text-[#B91C1C] transition-colors cursor-pointer"
              >
                Como Funciona
              </button>
              <button
                type="button"
                onClick={() => scrollToSection(testimonialsRef)}
                className="hover:text-[#B91C1C] transition-colors cursor-pointer"
              >
                Depoimentos
              </button>
              <button
                type="button"
                onClick={() => scrollToSection(packagesRef)}
                className="hover:text-[#B91C1C] transition-colors cursor-pointer"
              >
                Pacotes
              </button>
            </div>

            <button
              type="button"
              onClick={() => scrollToSection(packagesRef)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-3.5 py-2 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#166534] transition-all cursor-pointer"
            >
              Criar Vídeo ✨
            </button>
          </div>
        </nav>
      </div>

      {/* 2. HERO SECTION CINEMATOGRÁFICA */}
      <header
        id="topo"
        className="relative overflow-hidden bg-paper-warm pt-8 pb-12 sm:pt-14 sm:pb-20 border-b border-amber-100/80"
      >
        <SnowfallOverlay />

        {/* Ambient Golden Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[420px] w-[680px] rounded-full bg-amber-300/15 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Hero Copy */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-[#B91C1C]">
                <Sparkles className="h-4 w-4 text-[#D97706]" />
                Oficina Oficial do Polo Norte • Animação 3D
              </p>

              <h1 className="mt-3 font-display text-[2rem] sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-[#1E293B] leading-[1.1]">
                Imagine a carinha do seu filho quando o{' '}
                <span className="relative inline-block text-[#B91C1C]">
                  Papai Noel
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 left-0 right-0 h-2 rounded-full bg-[#F59E0B]/30 -z-10"
                  />
                </span>{' '}
                chamar ele pelo nome!
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Um vídeo mágico em 3D diretamente da Oficina do Polo Norte,
                elogiando as conquistas do seu pequeno. Pronto para emocionar
                toda a família na noite de Natal.
              </p>

              {/* Hero CTAs */}
              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToSection(packagesRef)}
                  className="animate-cta-glow w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#15803D] to-[#166534] px-8 py-4 text-base sm:text-lg font-extrabold text-white shadow-xl hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                >
                  Personalizar Vídeo Agora ✨
                  <ArrowRight className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsVideoOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-white/90 backdrop-blur-sm px-6 py-4 text-sm sm:text-base font-bold text-[#1E293B] border border-amber-200/90 shadow-warm-lg hover:border-[#D97706] hover:bg-amber-50/60 transition-all cursor-pointer"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B91C1C]/10 text-[#B91C1C]">
                    <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                  </span>
                  Ver Exemplo Real
                </button>
              </div>

              {/* Stacked Family Avatars + Rating */}
              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <div className="flex items-center -space-x-2.5">
                  {FAMILY_AVATARS.map((av, idx) => (
                    <span
                      key={idx}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${av.bg} text-[11px] font-extrabold text-white ring-2 ring-[#FFFDF9] shadow-sm`}
                    >
                      {av.initials}
                    </span>
                  ))}
                  <span className="inline-flex h-9 px-2.5 items-center justify-center rounded-full bg-amber-100 text-[11px] font-extrabold text-[#B45309] ring-2 ring-[#FFFDF9] shadow-sm">
                    +12k
                  </span>
                </div>

                <div className="text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-1 text-[#F59E0B]">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                    <span className="ml-1 text-xs sm:text-sm font-extrabold text-[#1E293B]">
                      4,9/5
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    +12.400 famílias encantadas • Entrega garantida no WhatsApp
                  </p>
                </div>
              </div>
            </div>

            {/* Vertical 9:16 Video Player Mockup with Floating Cards */}
            <div className="lg:col-span-5 flex justify-center py-2">
              <div className="relative w-full max-w-[275px] sm:max-w-[305px]">
                {/* Warm decorative halo behind phone */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-6 rounded-[3rem] bg-gradient-to-tr from-[#B91C1C]/25 via-[#F59E0B]/30 to-[#15803D]/20 blur-2xl"
                />

                {/* Phone Mockup Frame */}
                <div className="relative rounded-[2.4rem] bg-gradient-to-b from-[#2A374A] to-[#0F172A] p-2.5 shadow-warm-xl border-2 border-[#F59E0B]/55">
                  {/* Dynamic Island Notch */}
                  <div
                    aria-hidden="true"
                    className="absolute top-4 left-1/2 -translate-x-1/2 z-20 h-4 w-20 rounded-full bg-black/80 border border-white/10"
                  />

                  <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[1.85rem] bg-slate-900">
                    <img
                      src="./santa-preview.jpg"
                      alt="Prévia do Vídeo 3D Personalizado do Papai Noel"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/35" />

                    {/* Top badge inside video */}
                    <div className="absolute top-7 left-3.5 right-3.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white border border-white/15">
                        <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                        PREVIEW 3D
                      </span>
                      <span className="rounded-full gold-shimmer px-2.5 py-0.5 text-[10px] font-extrabold text-white uppercase tracking-wider shadow-xs">
                        9:16 HD
                      </span>
                    </div>

                    {/* Play Button */}
                    <button
                      type="button"
                      onClick={() => setIsVideoOpen(true)}
                      aria-label="Assistir exemplo real do vídeo do Papai Noel"
                      className="absolute inset-0 flex flex-col items-center justify-center group cursor-pointer"
                    >
                      <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-white/95 text-[#B91C1C] shadow-[0_0_35px_rgba(245,158,11,0.75)] ring-4 ring-white/30 transition-transform duration-300 group-hover:scale-110">
                        <Play className="h-8 w-8 fill-current ml-1" />
                      </div>
                      <span className="mt-3 rounded-full bg-black/70 backdrop-blur-md px-3.5 py-1 text-xs font-bold text-white border border-white/20">
                        Toque para assistir
                      </span>
                    </button>

                    {/* Bottom caption */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 rounded-2xl bg-black/70 backdrop-blur-md p-3 border border-white/15 text-center">
                      <p className="text-xs font-semibold text-white leading-snug">
                        “Ho, ho, ho! Olá, <span className="text-[#FCD34D] font-bold">Lucas</span>! Vi no meu Livro Mágico...”
                      </p>
                    </div>
                  </div>
                </div>

                {/* Floating Card 1: WhatsApp Notification (Left) */}
                <div
                  aria-hidden="true"
                  className="animate-float-slow hidden sm:flex items-center gap-2.5 absolute -left-14 bottom-20 z-20 rounded-2xl bg-white/95 backdrop-blur-md px-3.5 py-2.5 shadow-warm-xl border border-emerald-200/90 max-w-[235px]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-[#15803D]">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold text-[#1E293B] leading-tight">
                      🎅 Papai Noel enviou um vídeo
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-[#15803D]">
                        Para Lucas • 0:45
                      </span>
                      <div className="flex items-end gap-0.5 h-3">
                        <span className="w-0.5 h-2 bg-[#15803D] rounded-full animate-soundbar" />
                        <span className="w-0.5 h-3 bg-[#15803D] rounded-full animate-soundbar" style={{ animationDelay: '0.2s' }} />
                        <span className="w-0.5 h-1.5 bg-[#15803D] rounded-full animate-soundbar" style={{ animationDelay: '0.4s' }} />
                        <span className="w-0.5 h-2.5 bg-[#15803D] rounded-full animate-soundbar" style={{ animationDelay: '0.6s' }} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Card 2: Magic Book Badge (Right) */}
                <div
                  aria-hidden="true"
                  className="animate-float-delayed hidden sm:flex items-center gap-2 absolute -right-12 top-20 z-20 rounded-2xl bg-white/95 backdrop-blur-md px-3.5 py-2.5 shadow-warm-xl border border-amber-300/80 max-w-[205px]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-[#D97706]">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <p className="text-[11px] font-bold text-[#1E293B] leading-tight">
                    Foto no Livro Mágico + Certificado PDF
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Pillar Trust Strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="flex items-center gap-3 rounded-2xl bg-white/85 backdrop-blur-sm px-4 py-3 border border-amber-200/70 shadow-xs">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#B91C1C]">
                <Film className="h-4 w-4" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#1E293B] leading-tight">
                Qualidade 3D de Cinema
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/85 backdrop-blur-sm px-4 py-3 border border-amber-200/70 shadow-xs">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#15803D]">
                <Clock className="h-4 w-4" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#1E293B] leading-tight">
                Entrega em 15 min no WhatsApp
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/85 backdrop-blur-sm px-4 py-3 border border-amber-200/70 shadow-xs">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                <Mic className="h-4 w-4" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#1E293B] leading-tight">
                Pronúncia Brasileira Perfeita
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/85 backdrop-blur-sm px-4 py-3 border border-amber-200/70 shadow-xs">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#15803D]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#1E293B] leading-tight">
                Garantia Total de 7 Dias
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 3. A EMOÇÃO NA NOITE DE NATAL + COMO FUNCIONA */}
        <section
          ref={howItWorksRef}
          className="py-16 sm:py-24 bg-white relative overflow-hidden"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            {/* Editorial Feature Showcase: Child Reaction + Magic Book */}
            <div className="rounded-[2rem] bg-gradient-to-br from-[#FFF9F0] via-[#FFFDF9] to-amber-50/70 p-5 sm:p-8 lg:p-10 border border-amber-200/80 shadow-warm-lg mb-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 relative">
                  <div className="relative overflow-hidden rounded-3xl border-2 border-[#F59E0B]/40 shadow-warm-xl">
                    <img
                      src="./child-reaction.jpg"
                      alt="Mãe e criança sorrindo encantadas assistindo ao vídeo do Papai Noel no celular"
                      className="w-full aspect-[4/3] object-cover"
                    />
                    <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-black/60 backdrop-blur-md px-4 py-2.5 text-white border border-white/15">
                      <p className="text-xs sm:text-sm font-semibold">
                        ✨ Uma memória inesquecível para gravar e guardar para sempre
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#B91C1C]">
                    <Heart className="h-3.5 w-3.5 fill-current" />
                    Magia que atravessa a tela
                  </span>
                  <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#1E293B] leading-tight">
                    O brilho nos olhinhos deles quando o Noel abre o Livro Mágico
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    Não é apenas um vídeo genérico: o Papai Noel olha para a
                    câmera na oficina aconchegante do Polo Norte, fala o nome do
                    seu filho com perfeição, elogia suas conquistas e ainda mostra
                    a foto dele dentro do Livro dos Bons Meninos.
                  </p>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl bg-white p-3.5 border border-amber-200/80 shadow-xs">
                    <img
                      src="./magic-book.jpg"
                      alt="Livro Mágico e Certificado Oficial de Bom Comportamento"
                      className="h-20 w-full sm:h-16 sm:w-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1">
                      <p className="text-xs sm:text-sm font-extrabold text-[#1E293B]">
                        Inclui Certificado Oficial de Bom Comportamento
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Enviado em PDF pronto para imprimir e colocar junto com
                        os presentes (Pacotes Mágico e Irmãos).
                      </p>
                      <button
                        type="button"
                        onClick={() => openCertificateModal('certificate')}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B91C1C] hover:text-[#991B1B] underline decoration-[#F59E0B] underline-offset-4 cursor-pointer"
                      >
                        <ScrollText className="h-3.5 w-3.5" />
                        Ver &amp; Baixar Certificado / Carta em PDF
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Storybook 3-Step Timeline */}
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#D97706]">
                Simples, rápido e emocionante
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-[#1E293B]">
                Como a mágica acontece em 3 passos
              </h2>
            </div>

            <div className="relative mt-12">
              {/* Dashed Connector Line on Desktop */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-14 left-[16%] right-[16%] h-0.5 border-t-2 border-dashed border-amber-300"
              />

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3 relative z-10">
                {/* Passo 1 */}
                <div className="group rounded-3xl bg-[#FFFDF9] p-6 sm:p-8 border border-amber-200/80 shadow-warm-lg hover:-translate-y-1 transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B91C1C] to-[#991B1B] text-white font-display text-2xl font-extrabold shadow-md">
                      1
                    </div>
                    <span className="rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold text-[#B91C1C] border border-red-200/70">
                      Leva 1 minuto
                    </span>
                  </div>
                  <div className="mt-5 flex items-center gap-2">
                    <Gift className="h-5 w-5 text-[#D97706]" />
                    <h3 className="font-display text-xl font-bold text-[#1E293B]">
                      Personalize o pedido
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                    Escolha o pacote e preencha o nome e o elogio da criança. Se
                    quiser, adicione uma foto para o Livro Mágico.
                  </p>
                </div>

                {/* Passo 2 */}
                <div className="group rounded-3xl bg-[#FFFDF9] p-6 sm:p-8 border border-amber-200/80 shadow-warm-lg hover:-translate-y-1 transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white font-display text-2xl font-extrabold shadow-md">
                      2
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-[#D97706] border border-amber-200/80">
                      Renderização 3D
                    </span>
                  </div>
                  <div className="mt-5 flex items-center gap-2">
                    <Wand2 className="h-5 w-5 text-[#B91C1C]" />
                    <h3 className="font-display text-xl font-bold text-[#1E293B]">
                      Produção no Polo Norte
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                    Nossa equipe no Polo Norte cria a mágica em minutos, com
                    animação 3D cinematográfica e pronúncia perfeita.
                  </p>
                </div>

                {/* Passo 3 */}
                <div className="group rounded-3xl bg-[#FFFDF9] p-6 sm:p-8 border border-amber-200/80 shadow-warm-lg hover:-translate-y-1 transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#15803D] to-[#166534] text-white font-display text-2xl font-extrabold shadow-md">
                      3
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-[#15803D] border border-emerald-200/80">
                      Direto no WhatsApp
                    </span>
                  </div>
                  <div className="mt-5 flex items-center gap-2">
                    <MessageCircle className="h-5 w-5 text-[#15803D]" />
                    <h3 className="font-display text-xl font-bold text-[#1E293B]">
                      Receba e emocione
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                    Receba o vídeo pronto direto no seu WhatsApp em até 15 minutos
                    para mostrar na noite de Natal e gravar a reação!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. PROVA SOCIAL (ESTILO PRINT / WHATSAPP VERIFICADO) */}
        <section
          ref={testimonialsRef}
          className="py-16 sm:py-24 bg-paper-warm border-t border-amber-100/80"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-1 text-[#F59E0B] mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-current" />
                ))}
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#1E293B]">
                Famílias que já viveram essa emoção
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                Mensagens reais de mães e pais que receberam o vídeo no WhatsApp
                e registraram o momento mágico
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {DEPOIMENTOS.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-3xl bg-white p-6 shadow-warm-lg border border-amber-200/70 hover:border-[#F59E0B] transition-all"
                >
                  <div>
                    {/* Header estilo contato verificado */}
                    <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#B91C1C] to-[#D97706] text-xs font-extrabold text-white shadow-xs">
                          {getInitials(item.parentName)}
                        </span>
                        <div>
                          <p className="text-sm font-extrabold text-[#1E293B]">
                            {item.parentName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.childInfo}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-[#15803D] border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" />
                        Verificado
                      </span>
                    </div>

                    {/* Balão estilo mensagem WhatsApp */}
                    <div className="mt-4 rounded-2xl rounded-tl-sm bg-[#FFF9F0] p-4 border border-amber-200/60">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex gap-0.5 text-[#F59E0B]">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </div>
                        <span className="text-[10px] font-bold text-[#D97706]">
                          {item.verifiedLabel}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-700">
                        “{item.quote}”
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                    <span>{item.city}</span>
                    <span>{item.timeAgo}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. SELEÇÃO DE PACOTES PREMIUM */}
        <section
          id="pacotes"
          ref={packagesRef}
          className="py-16 sm:py-24 bg-gradient-to-b from-amber-50/50 via-[#FFFDF9] to-[#FFFDF9] border-t border-amber-100"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#B91C1C]">
                Valores Especiais de Natal 2026
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-[#1E293B]">
                Escolha o pacote ideal para o seu filho
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                Pagamento único, sem mensalidades. Receba tudo pronto no seu
                WhatsApp em até 15 minutos.
              </p>
            </div>

            {/* Pricing Cards Grid */}
            <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-3 lg:items-stretch">
              {PACKAGES.map((pkg) => {
                const isSelected = selectedPackageId === pkg.id;
                const isPopular = Boolean(pkg.badge);

                return (
                  <div
                    key={pkg.id}
                    className={`relative flex flex-col justify-between rounded-[2rem] overflow-hidden transition-all ${
                      isPopular
                        ? 'bg-white border-2 border-[#F59E0B] shadow-warm-xl lg:-translate-y-3'
                        : 'bg-white border border-amber-200/80 shadow-warm-lg hover:border-[#D97706]/70'
                    } ${
                      isSelected ? 'ring-3 ring-[#15803D] ring-offset-2 ring-offset-[#FFFDF9]' : ''
                    }`}
                  >
                    {/* Header diferenciado VIP no Pacote Mágico */}
                    {isPopular ? (
                      <div className="bg-gradient-to-br from-[#991B1B] via-[#B91C1C] to-[#7F1D1D] px-6 pt-7 pb-6 text-white relative">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <span className="inline-flex items-center gap-1 rounded-full gold-shimmer px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md">
                            <Sparkles className="h-3.5 w-3.5" />
                            MAIS ESCOLHIDO PELAS MÃES
                          </span>
                          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-[#FCD34D] border border-white/20">
                            {pkg.duration}
                          </span>
                        </div>
                        <h3 className="font-display text-2xl sm:text-[1.65rem] font-extrabold text-white">
                          {pkg.name}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-amber-100/90">
                          {pkg.subtitle}
                        </p>
                        <div className="mt-4 flex items-baseline justify-between gap-2">
                          <div className="flex items-baseline gap-2.5">
                            <span className="text-xs font-semibold text-amber-200/80 line-through">
                              {pkg.oldPriceFormatted}
                            </span>
                            <span className="font-display text-4xl font-extrabold text-[#FCD34D]">
                              {pkg.priceFormatted}
                            </span>
                          </div>
                          <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-extrabold text-emerald-200 border border-emerald-400/30">
                            Economize R$ 40,00
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="px-6 sm:px-7 pt-7 pb-2">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-[#D97706] border border-amber-200">
                            {pkg.duration}
                          </span>
                          {pkg.id === 'Irmaos' && (
                            <span className="rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold text-[#B91C1C] border border-red-200">
                              Até 3 crianças
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-2xl font-bold text-[#1E293B]">
                          {pkg.name}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-slate-500">
                          {pkg.subtitle}
                        </p>
                        <div className="mt-5 flex items-baseline gap-2.5">
                          <span className="text-xs font-semibold text-slate-400 line-through">
                            {pkg.oldPriceFormatted}
                          </span>
                          <span className="font-display text-4xl font-extrabold text-[#B91C1C]">
                            {pkg.priceFormatted}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-emerald-700">
                          Pagamento único • Entrega em até 15 min
                        </p>
                      </div>
                    )}

                    {/* Features + Action Button */}
                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-7 pt-5">
                      <ul className="space-y-3.5">
                        {pkg.features.map((feat, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 text-sm text-slate-700"
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                                isPopular
                                  ? 'bg-amber-100 text-[#D97706]'
                                  : 'bg-emerald-100 text-[#15803D]'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                            </span>
                            <span className="leading-snug">{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        onClick={() => handleSelectPackage(pkg.id, true)}
                        className={`mt-8 w-full rounded-2xl py-4 px-5 text-sm sm:text-base font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                          isSelected
                            ? 'bg-[#15803D] text-white shadow-lg'
                            : isPopular
                            ? 'animate-cta-glow bg-gradient-to-r from-[#15803D] to-[#166534] text-white shadow-xl hover:brightness-110'
                            : 'bg-[#1E293B] text-white hover:bg-slate-800 shadow-md'
                        }`}
                      >
                        {isSelected
                          ? `✓ ${pkg.name} Selecionado`
                          : `Escolher ${pkg.name}`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. CHECKOUT & FORMULÁRIO DE PERSONALIZAÇÃO */}
        <section
          id="checkout"
          ref={checkoutRef}
          className="py-16 sm:py-24 bg-paper-warm border-t border-amber-100"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="rounded-[2rem] bg-white p-5 sm:p-9 shadow-warm-xl border border-amber-200/90">
              {/* Checkout Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-amber-100">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#15803D] border border-emerald-200">
                    <Lock className="h-3.5 w-3.5" />
                    Checkout Seguro e Rápido
                  </span>
                  <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#1E293B]">
                    Personalize o Vídeo Agora
                  </h2>
                </div>

                {/* Live Selected Package Pill */}
                <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-[#FFFDF9] px-4 py-3 border border-[#F59E0B]/45 text-left sm:text-right shadow-xs">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#D97706]">
                    Total do pedido
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-[#1E293B]">
                    {selectedPackage.name} —{' '}
                    <span className="text-[#B91C1C] tabular-nums">
                      {finalTotalFormatted}
                    </span>
                  </p>
                  {orderBumpActive && (
                    <p className="text-[11px] font-bold text-[#15803D]">
                      + Carta Oficial (PDF) &amp; Áudio Surpresa
                    </p>
                  )}
                </div>
              </div>

              {/* Aviso Discreto de Urgência no Checkout */}
              <div className="mt-5 flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-[#FFFDF9] to-red-50/70 px-4 py-3 border border-[#F59E0B]/40">
                <Clock className="h-4 w-4 shrink-0 text-[#B91C1C]" />
                <p className="text-xs sm:text-sm font-semibold text-[#1E293B]">
                  {URGENCY_COPY.checkoutUrgency}
                  <span className="hidden sm:inline font-normal text-slate-600">
                    {' '}
                    — {URGENCY_COPY.checkoutSubtext}
                  </span>
                </p>
              </div>

              {cardSuccess && submittedOrder ? (
                <div className="py-10 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-[#15803D]">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 border border-slate-200">
                    <span>Pedido:</span>
                    <span className="font-mono text-[#B91C1C]">
                      {submissionResult?.pedido_id || submittedOrder.pedido_id}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1E293B]">
                    Pedido Confirmado com Sucesso! 🎄
                  </h3>
                  <p className="mx-auto max-w-md text-sm sm:text-base text-slate-600">
                    Os duendes do Polo Norte já começaram a produzir o vídeo de{' '}
                    <strong className="text-[#B91C1C]">
                      {submittedOrder.nome_crianca}
                    </strong>{' '}
                    ({submittedOrder.pacote_selecionado}
                    {submittedOrder.order_bump_ativo
                      ? ' + Carta Oficial & Áudio Surpresa'
                      : ''}
                    , no valor de{' '}
                    <strong className="text-[#15803D]">
                      R$ {submittedOrder.valor_total.toFixed(2).replace('.', ',')}
                    </strong>
                    )! Em até 15 minutos enviaremos no WhatsApp{' '}
                    <strong className="text-[#1E293B]">
                      {submittedOrder.whatsapp_responsavel}
                    </strong>
                    .
                  </p>
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        printOrSaveAsPdf('certificate', {
                          childName: submittedOrder.nome_crianca,
                          praise: submittedOrder.elogio,
                          parentName: submittedOrder.nome_responsavel,
                          orderId:
                            submissionResult?.pedido_id ||
                            submittedOrder.pedido_id,
                          childPhotoUrl: submittedOrder.foto_crianca,
                          packageId: submittedOrder.pacote_selecionado,
                        })
                      }
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-sm font-extrabold text-white shadow-md hover:bg-[#166534] transition-colors cursor-pointer"
                    >
                      <Printer className="h-4 w-4" />
                      Baixar Certificado Oficial (PDF)
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        printOrSaveAsPdf('letter', {
                          childName: submittedOrder.nome_crianca,
                          praise: submittedOrder.elogio,
                          parentName: submittedOrder.nome_responsavel,
                          orderId:
                            submissionResult?.pedido_id ||
                            submittedOrder.pedido_id,
                          childPhotoUrl: submittedOrder.foto_crianca,
                          packageId: submittedOrder.pacote_selecionado,
                        })
                      }
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-amber-50 px-5 py-3 text-sm font-extrabold text-[#B45309] border border-[#F59E0B]/50 hover:bg-amber-100 transition-colors cursor-pointer"
                    >
                      <Mail className="h-4 w-4" />
                      Baixar Carta do Polo Norte (PDF)
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCardSuccess(false)}
                    className="mt-2 inline-flex items-center justify-center rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    Fazer outro pedido
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitForm} noValidate className="mt-6 space-y-6">
                  {/* Trocar Pacote Rápido */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      1. Confirme seu pacote
                    </label>
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                      {PACKAGES.map((pkg) => {
                        const active = pkg.id === selectedPackageId;
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => handleSelectPackage(pkg.id, false)}
                            className={`rounded-2xl p-3 sm:p-3.5 text-left border transition-all cursor-pointer ${
                              active
                                ? 'border-[#15803D] bg-emerald-50/70 ring-2 ring-[#15803D]/30 shadow-xs'
                                : 'border-slate-200 bg-slate-50/60 hover:border-amber-300'
                            }`}
                          >
                            <p className="text-xs sm:text-sm font-bold text-[#1E293B] truncate">
                              {pkg.id === 'Basico'
                                ? 'Básico'
                                : pkg.id === 'Magico'
                                ? 'Mágico'
                                : 'Irmãos'}
                            </p>
                            <p className="mt-0.5 text-xs sm:text-sm font-extrabold text-[#B91C1C]">
                              {pkg.priceFormatted}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dados do Responsável */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="nome_responsavel"
                        className="block text-sm font-bold text-[#1E293B] mb-1.5"
                      >
                        Seu Nome (Pai / Mãe / Familiar) *
                      </label>
                      <input
                        id="nome_responsavel"
                        name="nome_responsavel"
                        type="text"
                        value={nomeResponsavel}
                        onChange={(e) => {
                          setNomeResponsavel(e.target.value);
                          if (formErrors.nome_responsavel) {
                            setFormErrors((prev) => {
                              const next = { ...prev };
                              delete next.nome_responsavel;
                              return next;
                            });
                          }
                        }}
                        placeholder="Ex: Ana Paula Silva"
                        className="w-full rounded-xl border border-slate-300 bg-[#FFFDF9] px-4 py-3 text-sm text-[#1E293B] placeholder:text-slate-400 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20"
                      />
                      {formErrors.nome_responsavel && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#B91C1C]">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {formErrors.nome_responsavel}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="whatsapp_responsavel"
                        className="block text-sm font-bold text-[#1E293B] mb-1.5"
                      >
                        Seu WhatsApp com DDD *
                      </label>
                      <input
                        id="whatsapp_responsavel"
                        name="whatsapp_responsavel"
                        type="tel"
                        inputMode="numeric"
                        value={whatsappResponsavel}
                        onChange={(e) => {
                          setWhatsappResponsavel(formatWhatsAppMask(e.target.value));
                          if (formErrors.whatsapp_responsavel) {
                            setFormErrors((prev) => {
                              const next = { ...prev };
                              delete next.whatsapp_responsavel;
                              return next;
                            });
                          }
                        }}
                        placeholder="(11) 99999-9999"
                        className="w-full rounded-xl border border-slate-300 bg-[#FFFDF9] px-4 py-3 text-sm text-[#1E293B] placeholder:text-slate-400 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20"
                      />
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]">
                        <MessageCircle className="h-3.5 w-3.5" />
                        É aqui que enviaremos o vídeo!
                      </p>
                      {formErrors.whatsapp_responsavel && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#B91C1C]">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {formErrors.whatsapp_responsavel}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Dados da Criança */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="nome_crianca"
                        className="block text-sm font-bold text-[#1E293B] mb-1.5"
                      >
                        {selectedPackageId === 'Irmaos'
                          ? 'Nome das Crianças (até 3) *'
                          : 'Nome da Criança *'}
                      </label>
                      <input
                        id="nome_crianca"
                        name="nome_crianca"
                        type="text"
                        value={nomeCrianca}
                        onChange={(e) => {
                          setNomeCrianca(e.target.value);
                          if (formErrors.nome_crianca) {
                            setFormErrors((prev) => {
                              const next = { ...prev };
                              delete next.nome_crianca;
                              return next;
                            });
                          }
                        }}
                        placeholder={
                          selectedPackageId === 'Irmaos'
                            ? 'Ex: Pedro, Sofia e Lucas'
                            : 'Ex: Cauã'
                        }
                        className="w-full rounded-xl border border-slate-300 bg-[#FFFDF9] px-4 py-3 text-sm text-[#1E293B] placeholder:text-slate-400 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20"
                      />
                      {formErrors.nome_crianca && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#B91C1C]">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {formErrors.nome_crianca}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="pronuncia"
                        className="block text-sm font-bold text-[#1E293B] mb-1.5"
                      >
                        Pronúncia do Nome{' '}
                        <span className="font-normal text-slate-400">
                          (opcional)
                        </span>
                      </label>
                      <input
                        id="pronuncia"
                        name="pronuncia"
                        type="text"
                        value={pronuncia}
                        onChange={(e) => setPronuncia(e.target.value)}
                        placeholder="Ex: Cauã - lê-se Cauãn"
                        className="w-full rounded-xl border border-slate-300 bg-[#FFFDF9] px-4 py-3 text-sm text-[#1E293B] placeholder:text-slate-400 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20"
                      />
                    </div>
                  </div>

                  {/* Elogio com contador de 60 caracteres + Sugestões */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="elogio"
                        className="block text-sm font-bold text-[#1E293B]"
                      >
                        O que o Papai Noel deve elogiar? *
                      </label>
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          elogio.length >= 55 ? 'text-[#B91C1C]' : 'text-slate-500'
                        }`}
                      >
                        {elogio.length}/60 caracteres
                      </span>
                    </div>
                    <input
                      id="elogio"
                      name="elogio"
                      type="text"
                      maxLength={60}
                      value={elogio}
                      onChange={(e) => {
                        setElogio(e.target.value.slice(0, 60));
                        if (formErrors.elogio) {
                          setFormErrors((prev) => {
                            const next = { ...prev };
                            delete next.elogio;
                            return next;
                          });
                        }
                      }}
                      placeholder="Ex: ajudou muito a mamãe e foi super obediente"
                      className="w-full rounded-xl border border-slate-300 bg-[#FFFDF9] px-4 py-3 text-sm text-[#1E293B] placeholder:text-slate-400 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20"
                    />
                    {formErrors.elogio && (
                      <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#B91C1C]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {formErrors.elogio}
                      </p>
                    )}

                    {/* Sugestões clicáveis rápidas */}
                    <div className="mt-2.5">
                      <p className="text-xs font-medium text-slate-500 mb-1.5">
                        Sugestões rápidas (clique para preencher):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {SUGESTOES_ELOGIO.map((sugestao) => (
                          <button
                            key={sugestao}
                            type="button"
                            onClick={() => {
                              setElogio(sugestao);
                              setFormErrors((prev) => {
                                const next = { ...prev };
                                delete next.elogio;
                                return next;
                              });
                            }}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                              elogio === sugestao
                                ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-xs'
                                : 'bg-amber-50/80 text-slate-700 border-amber-200 hover:bg-amber-100'
                            }`}
                          >
                            + {sugestao}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* PRÉVIA AO VIVO DO CERTIFICADO & LIVRO MÁGICO */}
                  <div
                    aria-label="Prévia ao vivo da personalização no Livro Mágico"
                    className="rounded-2xl bg-gradient-to-br from-[#FFF9EB] via-[#FFFDF7] to-amber-100/60 p-4 sm:p-5 border border-[#D97706]/40 shadow-inner relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                        <ScrollText className="h-3.5 w-3.5" />
                        Prévia ao Vivo no Livro Mágico
                      </span>
                      <span className="rounded-full bg-[#B91C1C] px-2 py-0.5 text-[10px] font-bold text-[#FEF3C7]">
                        Selo Polo Norte
                      </span>
                    </div>
                    <p className="font-display text-sm sm:text-base text-[#1E293B] leading-relaxed italic">
                      “Certificamos no Livro Mágico do Polo Norte que{' '}
                      <strong className="not-italic text-[#B91C1C] underline decoration-[#F59E0B]/60 decoration-2 underline-offset-2">
                        {previewChildName}
                      </strong>{' '}
                      está na Lista de Ouro do Papai Noel porque{' '}
                      <strong className="not-italic text-[#15803D]">
                        {previewPraise}
                      </strong>
                      !”
                    </p>
                    <div className="mt-3 pt-2.5 border-t border-amber-200/70 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-500">
                        Pronto para imprimir em A4 (alta resolução)
                      </span>
                      <button
                        type="button"
                        onClick={() => openCertificateModal('certificate')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-[#B91C1C] border border-[#F59E0B]/50 shadow-xs hover:bg-amber-50 transition-colors cursor-pointer"
                      >
                        <ScrollText className="h-3.5 w-3.5" />
                        Ver &amp; Baixar Certificado / Carta em PDF
                      </button>
                    </div>
                  </div>

                  {/* Upload de Foto (visível apenas se Pacote Mágico ou Família) */}
                  {showPhotoUpload && (
                    <div className="rounded-2xl bg-amber-50/60 p-4 border border-dashed border-[#D97706]/50">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <label
                            htmlFor="foto_crianca"
                            className="flex items-center gap-1.5 text-sm font-bold text-[#1E293B]"
                          >
                            <ImageIcon className="h-4 w-4 text-[#D97706]" />
                            Foto da Criança para o Livro Mágico
                          </label>
                          <p className="mt-0.5 text-xs text-slate-600">
                            Incluso no seu{' '}
                            <strong>{selectedPackage.name}</strong>! O Papai
                            Noel mostrará esta foto no vídeo.
                          </p>
                        </div>
                      </div>

                      {fotoCrianca ? (
                        <div className="mt-3 flex items-center gap-3 rounded-xl bg-white p-2.5 border border-amber-200">
                          <img
                            src={fotoCrianca}
                            alt="Prévia da foto da criança"
                            className="h-14 w-14 rounded-lg object-cover"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#1E293B] truncate">
                              {fotoNomeArquivo}
                            </p>
                            <p className="text-[11px] text-[#15803D] font-semibold">
                              Foto carregada com sucesso ✓
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setFotoCrianca(null);
                              setFotoNomeArquivo(null);
                            }}
                            aria-label="Remover foto"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <label
                          htmlFor="foto_crianca"
                          className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-3.5 text-xs sm:text-sm font-bold text-[#D97706] border border-amber-200 shadow-xs hover:bg-amber-50 transition-colors"
                        >
                          <Upload className="h-4 w-4" />
                          Escolher Foto da Galeria
                          <input
                            id="foto_crianca"
                            name="foto_crianca"
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            className="sr-only"
                          />
                        </label>
                      )}
                    </div>
                  )}

                  {/* ORDER BUMP INTERATIVO (LOGO ANTES DO PAGAMENTO) */}
                  <div className="pt-2">
                    <label
                      htmlFor="order_bump"
                      className={`block rounded-2xl p-4 sm:p-5 border-2 transition-all cursor-pointer select-none ${
                        orderBumpActive
                          ? 'border-[#15803D] bg-gradient-to-br from-emerald-50/85 via-[#FFFDF9] to-amber-50/75 shadow-md ring-2 ring-[#15803D]/20'
                          : 'border-dashed border-[#D97706]/75 bg-gradient-to-br from-amber-50/80 via-[#FFFDF9] to-amber-50/45 hover:border-[#D97706]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#B91C1C] to-[#D97706] px-3 py-1 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-white shadow-xs">
                          <Sparkles className="h-3 w-3" />
                          {ORDER_BUMP_OFFER.badge}
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-semibold text-slate-400 line-through">
                            {ORDER_BUMP_OFFER.oldPriceFormatted}
                          </span>
                          <span className="font-display text-base sm:text-lg font-extrabold text-[#15803D]">
                            {ORDER_BUMP_OFFER.priceFormatted}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <input
                          id="order_bump"
                          name="order_bump"
                          type="checkbox"
                          checked={orderBumpActive}
                          onChange={(e) => setOrderBumpActive(e.target.checked)}
                          className="mt-1 h-5 w-5 shrink-0 rounded border-amber-400 text-[#15803D] accent-[#15803D] focus:ring-2 focus:ring-[#15803D]/30 cursor-pointer"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm sm:text-base font-extrabold text-[#1E293B] leading-snug">
                            {ORDER_BUMP_OFFER.title}
                          </p>
                          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {ORDER_BUMP_OFFER.description}
                          </p>

                          <ul className="mt-3 space-y-1.5">
                            {ORDER_BUMP_OFFER.highlights.map((highlight, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2 text-xs font-semibold text-slate-700"
                              >
                                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#15803D]">
                                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                                </span>
                                <span>{highlight}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </label>
                  </div>

                  {/* ÁREA DE PAGAMENTO (CHECKOUT TRANSPARENTE) */}
                  <div className="pt-4 border-t border-slate-200">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                      2. Forma de Pagamento
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('pix')}
                        className={`flex flex-col items-center justify-center gap-1 rounded-2xl p-3.5 border text-center transition-all cursor-pointer ${
                          paymentMethod === 'pix'
                            ? 'border-[#15803D] bg-emerald-50/75 text-[#15803D] ring-2 ring-[#15803D]/30'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-extrabold text-sm">
                          <QrCode className="h-4 w-4" />
                          Pix
                        </div>
                        <span className="text-[11px] font-semibold leading-tight">
                          Aprovação Imediata • Entrega em 15 min
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cartao')}
                        className={`flex flex-col items-center justify-center gap-1 rounded-2xl p-3.5 border text-center transition-all cursor-pointer ${
                          paymentMethod === 'cartao'
                            ? 'border-[#15803D] bg-emerald-50/75 text-[#15803D] ring-2 ring-[#15803D]/30'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-extrabold text-sm">
                          <CreditCard className="h-4 w-4" />
                          Cartão de Crédito
                        </div>
                        <span className="text-[11px] font-semibold leading-tight">
                          Até 3x sem juros
                        </span>
                      </button>
                    </div>

                    {paymentMethod === 'pix' ? (
                      <div className="mt-4 rounded-2xl bg-emerald-50/60 p-4 border border-emerald-200/80">
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          Ao clicar abaixo, geraremos seu{' '}
                          <strong>QR Code Pix</strong> exclusivo. Assim que o
                          pagamento for confirmado, o vídeo entra em produção
                          imediata!
                        </p>
                      </div>
                    ) : (
                      <div className="mt-4 space-y-3 rounded-2xl bg-slate-50 p-4 border border-slate-200">
                        <div>
                          <label
                            htmlFor="cardNumber"
                            className="block text-xs font-bold text-slate-700 mb-1"
                          >
                            Número do Cartão
                          </label>
                          <input
                            id="cardNumber"
                            type="text"
                            inputMode="numeric"
                            value={cardNumber}
                            onChange={(e) =>
                              setCardNumber(formatCardNumber(e.target.value))
                            }
                            placeholder="0000 0000 0000 0000"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#15803D] focus:outline-none"
                          />
                          {formErrors.cardNumber && (
                            <p className="mt-1 text-xs text-[#B91C1C]">
                              {formErrors.cardNumber}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="cardName"
                            className="block text-xs font-bold text-slate-700 mb-1"
                          >
                            Nome Impresso no Cartão
                          </label>
                          <input
                            id="cardName"
                            type="text"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            placeholder="Como está no cartão"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#15803D] focus:outline-none"
                          />
                          {formErrors.cardName && (
                            <p className="mt-1 text-xs text-[#B91C1C]">
                              {formErrors.cardName}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="cardExpiry"
                              className="block text-xs font-bold text-slate-700 mb-1"
                            >
                              Validade
                            </label>
                            <input
                              id="cardExpiry"
                              type="text"
                              inputMode="numeric"
                              value={cardExpiry}
                              onChange={(e) =>
                                setCardExpiry(formatExpiry(e.target.value))
                              }
                              placeholder="MM/AA"
                              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#15803D] focus:outline-none"
                            />
                            {formErrors.cardExpiry && (
                              <p className="mt-1 text-xs text-[#B91C1C]">
                                {formErrors.cardExpiry}
                              </p>
                            )}
                          </div>
                          <div>
                            <label
                              htmlFor="cardCvv"
                              className="block text-xs font-bold text-slate-700 mb-1"
                            >
                              CVV
                            </label>
                            <input
                              id="cardCvv"
                              type="text"
                              inputMode="numeric"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) =>
                                setCardCvv(e.target.value.replace(/\D/g, ''))
                              }
                              placeholder="123"
                              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#15803D] focus:outline-none"
                            />
                            {formErrors.cardCvv && (
                              <p className="mt-1 text-xs text-[#B91C1C]">
                                {formErrors.cardCvv}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Resumo Dinâmico do Pedido */}
                    <div className="mt-5 rounded-2xl bg-amber-50/70 p-4 border border-amber-200/90 space-y-2 text-xs sm:text-sm">
                      <div className="flex items-center justify-between text-slate-600">
                        <span>{selectedPackage.name}</span>
                        <span className="font-semibold text-[#1E293B] tabular-nums">
                          {selectedPackage.priceFormatted}
                        </span>
                      </div>
                      {orderBumpActive && (
                        <div className="flex items-center justify-between text-[#15803D]">
                          <span className="font-medium">
                            + Carta Oficial (PDF) &amp; Áudio Surpresa
                          </span>
                          <span className="font-bold tabular-nums">
                            R$ {ORDER_BUMP_OFFER.price.toFixed(2).replace('.', ',')}
                          </span>
                        </div>
                      )}
                      <div className="pt-2 border-t border-amber-200/80 flex items-center justify-between font-extrabold text-[#1E293B] text-sm sm:text-base">
                        <span>Total a pagar</span>
                        <span className="font-display text-lg text-[#B91C1C] tabular-nums">
                          {finalTotalFormatted}
                        </span>
                      </div>
                    </div>

                    {/* Submit CTA */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="animate-cta-glow mt-4 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#15803D] to-[#166534] py-4 px-6 text-base sm:text-lg font-extrabold text-white shadow-xl hover:brightness-110 active:scale-[0.99] disabled:opacity-75 transition-all cursor-pointer"
                    >
                      {paymentMethod === 'pix' ? (
                        <>
                          <QrCode className="h-5 w-5" />
                          Gerar QR Code Pix ({finalTotalFormatted})
                        </>
                      ) : (
                        <>
                          <Lock className="h-5 w-5" />
                          Finalizar Pedido ({finalTotalFormatted})
                        </>
                      )}
                    </button>

                    <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                      <ShieldCheck className="h-4 w-4 text-[#15803D]" />
                      Pagamento 100% seguro • Garantia incondicional de 7 dias
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* 7. FAQ (PERGUNTAS FREQUENTES EM ACCORDION) */}
        <section className="py-16 sm:py-24 bg-white border-t border-amber-100">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="text-center">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#D97706]">
                Tire suas dúvidas
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-[#1E293B]">
                Perguntas Frequentes
              </h2>
            </div>

            <div className="mt-8 space-y-3.5">
              {FAQ_ITEMS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className={`rounded-2xl border transition-all overflow-hidden ${
                      isOpen
                        ? 'border-[#F59E0B]/70 bg-[#FFFDF9] shadow-warm-lg'
                        : 'border-slate-200 bg-[#FFFDF9] hover:border-amber-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-bold text-sm sm:text-base text-[#1E293B] hover:bg-amber-50/40 transition-colors cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#B91C1C] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-amber-100/60 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. GARANTIA E RODAPÉ */}
        <section className="py-14 bg-gradient-to-b from-[#FFFDF9] to-amber-50/60 border-t border-amber-100">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="rounded-[2rem] bg-white p-6 sm:p-9 shadow-warm-xl border border-[#F59E0B]/40 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full gold-shimmer text-white shadow-lg ring-4 ring-amber-100">
                <Award className="h-10 w-10" />
              </div>
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1E293B]">
                  Satisfação Garantida ou seu dinheiro de volta
                </h3>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Se por qualquer motivo o vídeo não emocionar você e sua
                  família, ou se houver qualquer ajuste necessário na pronúncia,
                  refazemos gratuitamente ou devolvemos 100% do seu valor. Compra
                  protegida e sem riscos.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-gradient-to-b from-[#1E293B] to-[#0F172A] text-slate-300 py-10 px-4 text-center text-xs sm:text-sm">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-white/90">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#F59E0B]" />
              Compra 100% Segura
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Dados Criptografados
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Heart className="h-3.5 w-3.5 text-[#B91C1C] fill-current" />
              Feito com Magia para o Natal 2026
            </span>
          </div>
          <p className="text-slate-400">
            © 2026 Oficina Mágica do Papai Noel • Todos os direitos reservados.
          </p>
        </div>
      </footer>

      {/* Modais Interativos */}
      <VideoPreviewModal
        isOpen={isVideoOpen}
        onClose={() => setIsVideoOpen(false)}
        onCustomizeClick={() => scrollToSection(packagesRef)}
        childName={nomeCrianca}
      />

      <PixModal
        isOpen={isPixModalOpen}
        onClose={() => setIsPixModalOpen(false)}
        orderData={submittedOrder}
        pixCode={
          submissionResult?.pix_copia_e_cola ??
          (submittedOrder ? generatePixPayload(submittedOrder) : undefined)
        }
        submissionResult={submissionResult}
        onOpenCertificateModal={() => openCertificateModal('certificate')}
      />

      <CertificateGeneratorModal
        key={isCertificateModalOpen ? `open-${certificateModalTab}` : 'closed'}
        isOpen={isCertificateModalOpen}
        onClose={() => setIsCertificateModalOpen(false)}
        initialTab={certificateModalTab}
        data={{
          childName:
            submittedOrder?.nome_crianca || nomeCrianca.trim() || 'Helena',
          praise:
            submittedOrder?.elogio ||
            elogio.trim() ||
            'ajudou muito a mamãe e brilhou este ano',
          parentName:
            submittedOrder?.nome_responsavel ||
            nomeResponsavel.trim() ||
            'Família Querida',
          orderId:
            submissionResult?.pedido_id ||
            submittedOrder?.pedido_id ||
            'NOEL-2026-OURO',
          childPhotoUrl: submittedOrder?.foto_crianca ?? fotoCrianca,
          packageId: submittedOrder?.pacote_selecionado || selectedPackageId,
        }}
      />

      {/* Prova Social Flutuante e Barra Sticky Mobile */}
      <SocialProofToast
        hidden={
          isVideoOpen ||
          isPixModalOpen ||
          isCertificateModalOpen ||
          !hasScrolledPastHero
        }
      />

      <StickyMobileCTA
        priceFormatted={finalTotalFormatted}
        packageName={selectedPackage.name}
        onCtaClick={() => scrollToSection(checkoutRef)}
        hidden={
          isVideoOpen ||
          isPixModalOpen ||
          isCertificateModalOpen ||
          isCheckoutVisible
        }
      />
    </div>
  );
}

export default App;
