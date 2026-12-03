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
  const [submittedOrder, setSubmittedOrder] = useState<CheckoutFormData | null>(null);
  const [submissionResult, setSubmissionResult] =
    useState<CheckoutSubmissionResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckoutVisible, setIsCheckoutVisible] = useState(false);
  const [cardSuccess, setCardSuccess] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string>('faq-1');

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

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#1E293B] flex flex-col pb-20 sm:pb-0">
      {/* 1. BARRA DE URGÊNCIA NO TOPO */}
      <div className="sticky top-0 z-40 bg-[#B91C1C] text-white px-3 py-2.5 text-center shadow-md border-b border-[#F59E0B]/30">
        <p className="mx-auto max-w-4xl text-xs sm:text-sm font-semibold tracking-wide leading-snug">
          🎄 Edição de Natal 2026: Receba o vídeo personalizado no seu WhatsApp
          em até <span className="underline decoration-[#F59E0B] decoration-2 underline-offset-2 font-bold">15 minutos!</span>
        </p>
      </div>

      {/* 2. HERO SECTION (DOBRA PRINCIPAL) */}
      <header className="relative overflow-hidden bg-gradient-to-b from-[#FFF8EE] via-[#FFFDF9] to-[#FFFDF9] pt-8 pb-14 sm:pt-12 sm:pb-20">
        <SnowfallOverlay />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 px-3.5 py-1.5 text-xs font-bold text-[#D97706] border border-[#F59E0B]/35 shadow-xs">
                <Sparkles className="h-3.5 w-3.5" />
                Oficina Oficial do Polo Norte • Qualidade 3D de Cinema
              </div>

              <h1 className="mt-4 font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-[#1E293B] leading-[1.12]">
                Imagine a carinha do seu filho quando o{' '}
                <span className="text-[#B91C1C]">Papai Noel</span> chamar ele
                pelo nome!
              </h1>

              <p className="mt-4 sm:mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Um vídeo mágico em 3D diretamente da Oficina do Polo Norte,
                elogiando as conquistas do seu pequeno. Pronto para emocionar
                toda a família.
              </p>

              {/* Hero CTA */}
              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToSection(packagesRef)}
                  className="animate-cta-glow w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#15803D] px-8 py-4 text-base sm:text-lg font-extrabold text-white shadow-xl hover:bg-[#166534] active:scale-[0.98] transition-all cursor-pointer"
                >
                  Personalizar Vídeo Agora ✨
                </button>

                <button
                  type="button"
                  onClick={() => setIsVideoOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-sm sm:text-base font-bold text-[#1E293B] border border-slate-200 shadow-sm hover:border-[#D97706]/50 hover:bg-amber-50/40 transition-all cursor-pointer"
                >
                  <Play className="h-4 w-4 text-[#B91C1C] fill-current" />
                  Ver Exemplo Real
                </button>
              </div>

              {/* Trust Micro-bar */}
              <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <div className="flex text-[#F59E0B]">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <strong className="text-[#1E293B]">4,9/5</strong> (+12.400 famílias)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MessageCircle className="h-4 w-4 text-[#15803D]" />
                  Envio direto no WhatsApp
                </span>
              </div>
            </div>

            {/* Vertical 9:16 Video Player Mockup */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[285px] sm:max-w-[310px]">
                {/* Warm decorative glow behind phone */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-[#B91C1C]/20 via-[#F59E0B]/25 to-[#15803D]/15 blur-2xl"
                />

                <div className="relative rounded-[2.2rem] bg-[#1E293B] p-2.5 shadow-2xl border-2 border-[#F59E0B]/45">
                  <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[1.7rem] bg-slate-900">
                    <img
                      src="./santa-preview.jpg"
                      alt="Prévia do Vídeo 3D Personalizado do Papai Noel"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/30" />

                    {/* Top badge inside video */}
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-white border border-white/15">
                        <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                        PREVIEW 3D
                      </span>
                      <span className="rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950 uppercase tracking-wider">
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
                      <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-white/95 text-[#B91C1C] shadow-[0_0_30px_rgba(245,158,11,0.65)] transition-transform duration-300 group-hover:scale-110">
                        <Play className="h-8 w-8 fill-current ml-1" />
                      </div>
                      <span className="mt-3 rounded-full bg-black/65 backdrop-blur-md px-3.5 py-1 text-xs font-bold text-white border border-white/20">
                        Toque para assistir
                      </span>
                    </button>

                    {/* Bottom caption */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 rounded-xl bg-black/65 backdrop-blur-md p-2.5 border border-white/10 text-center">
                      <p className="text-xs font-semibold text-white">
                        “Ho, ho, ho! Olá, <span className="text-[#F59E0B]">Lucas</span>! Vi no meu Livro Mágico...”
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 3. COMO FUNCIONA (3 PASSOS SIMPLES) */}
        <section className="py-14 sm:py-20 bg-white border-y border-amber-100/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#D97706]">
                Simples, rápido e emocionante
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-[#1E293B]">
                Como a mágica acontece em 3 passos
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* Passo 1 */}
              <div className="relative rounded-3xl bg-[#FFFDF9] p-6 sm:p-7 border border-amber-200/70 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#B91C1C]/10 text-[#B91C1C] font-display text-xl font-extrabold">
                  1
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Gift className="h-5 w-5 text-[#D97706]" />
                  <h3 className="font-display text-xl font-bold text-[#1E293B]">
                    Personalize o pedido
                  </h3>
                </div>
                <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Escolha o pacote e preencha o nome e o elogio da criança. Se
                  quiser, adicione uma foto para o Livro Mágico.
                </p>
              </div>

              {/* Passo 2 */}
              <div className="relative rounded-3xl bg-[#FFFDF9] p-6 sm:p-7 border border-amber-200/70 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D97706]/15 text-[#D97706] font-display text-xl font-extrabold">
                  2
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Wand2 className="h-5 w-5 text-[#B91C1C]" />
                  <h3 className="font-display text-xl font-bold text-[#1E293B]">
                    Produção no Polo Norte
                  </h3>
                </div>
                <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Nossa equipe no Polo Norte cria a mágica em minutos, com
                  animação 3D cinematográfica e pronúncia perfeita.
                </p>
              </div>

              {/* Passo 3 */}
              <div className="relative rounded-3xl bg-[#FFFDF9] p-6 sm:p-7 border border-amber-200/70 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#15803D]/15 text-[#15803D] font-display text-xl font-extrabold">
                  3
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-[#15803D]" />
                  <h3 className="font-display text-xl font-bold text-[#1E293B]">
                    Receba no WhatsApp
                  </h3>
                </div>
                <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Receba o vídeo pronto direto no seu WhatsApp em até 15 minutos
                  para mostrar na noite de Natal e gravar a reação!
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. PROVA SOCIAL (DEPOIMENTOS DE PAIS) */}
        <section className="py-14 sm:py-20 bg-[#FFFDF9]">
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
                Veja o que mães e pais estão contando após mostrarem o vídeo do
                Papai Noel
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {DEPOIMENTOS.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-3xl bg-white p-6 shadow-sm border border-slate-200/80 hover:border-[#F59E0B]/50 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5 text-[#F59E0B]">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#15803D] border border-emerald-200">
                        {item.verifiedLabel}
                      </span>
                    </div>

                    <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-slate-700">
                      “{item.quote}”
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#1E293B]">
                        {item.parentName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.childInfo} • {item.city}
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {item.timeAgo}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. SELEÇÃO DE PACOTES (TABELA DE PREÇOS) */}
        <section
          id="pacotes"
          ref={packagesRef}
          className="py-14 sm:py-20 bg-gradient-to-b from-amber-50/40 via-[#FFFDF9] to-[#FFFDF9] border-t border-amber-100"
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
                WhatsApp.
              </p>
            </div>

            {/* Magic Book & Certificate Highlight Banner */}
            <div className="mt-8 mx-auto max-w-3xl rounded-2xl bg-white p-3.5 sm:p-4 border border-amber-200/80 shadow-xs flex flex-col sm:flex-row items-center gap-4">
              <img
                src="./magic-book.jpg"
                alt="Livro Mágico do Papai Noel e Certificado Oficial de Bom Comportamento"
                className="h-24 w-full sm:w-36 rounded-xl object-cover shrink-0"
              />
              <div className="text-center sm:text-left">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#D97706]">
                  Incluso nos pacotes Mágico e Irmãos
                </p>
                <p className="mt-0.5 text-sm sm:text-base font-bold text-[#1E293B]">
                  Foto da criança dentro do Livro Mágico + Certificado Oficial em PDF
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  O Papai Noel mostra a foto do seu filho ao vivo no vídeo e você recebe o certificado para imprimir!
                </p>
              </div>
            </div>

            {/* Pricing Cards Grid */}
            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
              {PACKAGES.map((pkg) => {
                const isSelected = selectedPackageId === pkg.id;
                const isPopular = Boolean(pkg.badge);

                return (
                  <div
                    key={pkg.id}
                    className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-7 transition-all ${
                      isPopular
                        ? 'bg-white border-2 border-[#F59E0B] shadow-xl lg:-translate-y-2'
                        : 'bg-white border border-slate-200 shadow-sm hover:border-[#D97706]/50'
                    } ${
                      isSelected ? 'ring-2 ring-[#15803D] ring-offset-2' : ''
                    }`}
                  >
                    {pkg.badge && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#D97706] to-[#F59E0B] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow-md">
                          <Sparkles className="h-3.5 w-3.5" />
                          {pkg.badge}
                        </span>
                      </div>
                    )}

                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-2xl font-bold text-[#1E293B]">
                            {pkg.name}
                          </h3>
                          <p className="mt-1 text-xs sm:text-sm text-slate-500">
                            {pkg.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex items-baseline gap-2.5">
                        <span className="text-xs font-semibold text-slate-400 line-through">
                          {pkg.oldPriceFormatted}
                        </span>
                        <span className="font-display text-4xl font-extrabold text-[#B91C1C]">
                          {pkg.priceFormatted}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-emerald-700">
                        Pagamento único • Entrega em até 15 min
                      </p>

                      <ul className="mt-6 space-y-3">
                        {pkg.features.map((feat, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm text-slate-700"
                          >
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#15803D]">
                              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectPackage(pkg.id, true)}
                      className={`mt-8 w-full rounded-2xl py-4 px-5 text-sm sm:text-base font-extrabold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#15803D] text-white shadow-lg'
                          : isPopular
                          ? 'bg-[#15803D] text-white shadow-lg hover:bg-[#166534]'
                          : 'bg-[#1E293B] text-white hover:bg-slate-800'
                      }`}
                    >
                      {isSelected
                        ? `✓ ${pkg.name} Selecionado`
                        : `Escolher ${pkg.name}`}
                    </button>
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
          className="py-14 sm:py-20 bg-[#FFFDF9]"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="rounded-3xl bg-white p-5 sm:p-8 shadow-xl border border-amber-200/80">
              {/* Checkout Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-6 border-b border-slate-100">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
                    <Lock className="h-3.5 w-3.5" />
                    Checkout Seguro e Rápido
                  </span>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#1E293B]">
                    Personalize o Vídeo Agora
                  </h2>
                </div>

                {/* Live Selected Package Pill */}
                <div className="rounded-2xl bg-amber-50 px-4 py-2.5 border border-[#F59E0B]/40 text-left sm:text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#D97706]">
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
              <div className="mt-4 flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-[#FFFDF9] to-red-50/60 px-4 py-2.5 border border-[#F59E0B]/35">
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
                            className={`rounded-2xl p-3 text-left border transition-all cursor-pointer ${
                              active
                                ? 'border-[#15803D] bg-emerald-50/70 ring-1 ring-[#15803D]'
                                : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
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
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer border ${
                              elogio === sugestao
                                ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                                : 'bg-amber-50/80 text-slate-700 border-amber-200 hover:bg-amber-100'
                            }`}
                          >
                            + {sugestao}
                          </button>
                        ))}
                      </div>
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
                          ? 'border-[#15803D] bg-gradient-to-br from-emerald-50/80 via-[#FFFDF9] to-amber-50/70 shadow-md ring-2 ring-[#15803D]/20'
                          : 'border-dashed border-[#D97706]/70 bg-gradient-to-br from-amber-50/75 via-[#FFFDF9] to-amber-50/40 hover:border-[#D97706]'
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
                            ? 'border-[#15803D] bg-emerald-50/70 text-[#15803D] ring-1 ring-[#15803D]'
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
                            ? 'border-[#15803D] bg-emerald-50/70 text-[#15803D] ring-1 ring-[#15803D]'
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
                    <div className="mt-5 rounded-2xl bg-amber-50/60 p-4 border border-amber-200/80 space-y-2 text-xs sm:text-sm">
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
                      className="animate-cta-glow mt-4 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#15803D] py-4 px-6 text-base sm:text-lg font-extrabold text-white shadow-xl hover:bg-[#166534] active:scale-[0.99] disabled:opacity-75 transition-all cursor-pointer"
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
        <section className="py-14 sm:py-20 bg-white border-t border-amber-100">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="text-center">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#D97706]">
                Tire suas dúvidas
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-[#1E293B]">
                Perguntas Frequentes
              </h2>
            </div>

            <div className="mt-8 space-y-3">
              {FAQ_ITEMS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-2xl border border-slate-200 bg-[#FFFDF9] overflow-hidden"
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
        <section className="py-12 bg-gradient-to-b from-[#FFFDF9] to-amber-50/60 border-t border-amber-100">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-md border border-[#F59E0B]/35 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white shadow-lg">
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

      <footer className="bg-[#1E293B] text-slate-300 py-8 px-4 text-center text-xs sm:text-sm">
        <div className="mx-auto max-w-4xl space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-white/90">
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
      />

      {/* Prova Social Flutuante e Barra Sticky Mobile */}
      <SocialProofToast hidden={isVideoOpen || isPixModalOpen} />

      <StickyMobileCTA
        priceFormatted={finalTotalFormatted}
        packageName={selectedPackage.name}
        onCtaClick={() => scrollToSection(checkoutRef)}
        hidden={isVideoOpen || isPixModalOpen || isCheckoutVisible}
      />
    </div>
  );
}

export default App;
