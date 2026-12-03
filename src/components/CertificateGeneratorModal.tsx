import React, { useState } from 'react';
import {
  X,
  Download,
  Printer,
  ScrollText,
  Mail,
  Sparkles,
  Award,
} from 'lucide-react';
import {
  downloadDocumentHtml,
  printOrSaveAsPdf,
  type CertificateData,
  type OfficialDocumentType,
} from '../services/certificateService';

interface CertificateGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: OfficialDocumentType;
  data: CertificateData;
}

export const CertificateGeneratorModal: React.FC<
  CertificateGeneratorModalProps
> = ({ isOpen, onClose, initialTab = 'certificate', data }) => {
  const [activeTab, setActiveTab] = useState<OfficialDocumentType>(initialTab);
  const [customChildName, setCustomChildName] = useState<string | null>(null);
  const [customPraise, setCustomPraise] = useState<string | null>(null);

  if (!isOpen) return null;

  const resolvedChildName =
    customChildName !== null
      ? customChildName
      : data.childName.trim() || 'Helena';
  const resolvedPraise =
    customPraise !== null
      ? customPraise
      : data.praise.trim() || 'ajudou muito a mamãe e brilhou este ano';
  const resolvedParentName = data.parentName?.trim() || 'Família Querida';
  const resolvedOrderId = data.orderId?.trim() || 'NOEL-2026-OURO';

  const liveData: CertificateData = {
    childName: resolvedChildName,
    praise: resolvedPraise,
    parentName: resolvedParentName,
    orderId: resolvedOrderId,
    childPhotoUrl: data.childPhotoUrl ?? null,
    packageId: data.packageId,
  };

  const handleClose = () => {
    setCustomChildName(null);
    setCustomPraise(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Gerador de Certificado Oficial e Carta do Polo Norte"
    >
      <div className="relative w-full max-w-3xl rounded-3xl bg-[#FFFDF9] p-4 sm:p-7 shadow-2xl border border-[#F59E0B]/45 my-auto">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Fechar gerador de PDF"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Header */}
        <div className="pr-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#B45309] border border-amber-300/70">
            <Sparkles className="h-3.5 w-3.5" />
            Documentos Oficiais do Polo Norte
          </span>
          <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#1E293B]">
            Prévia &amp; Download em Alta Resolução (A4)
          </h3>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
            Personalize o nome e o elogio abaixo para ver como ficará impresso ou
            em PDF para enviar junto com o presente!
          </p>
        </div>

        {/* Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('certificate')}
            className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
              activeTab === 'certificate'
                ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-md'
                : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50/60'
            }`}
          >
            <ScrollText className="h-4 w-4 shrink-0" />
            <span>Certificado Oficial</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('letter')}
            className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
              activeTab === 'letter'
                ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-md'
                : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50/60'
            }`}
          >
            <Mail className="h-4 w-4 shrink-0" />
            <span>Carta do Polo Norte</span>
          </button>
        </div>

        {/* Live Test Inputs */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-amber-50/70 p-3.5 border border-amber-200/80">
          <div>
            <label
              htmlFor="modal_child_name"
              className="block text-[11px] font-bold uppercase tracking-wide text-slate-600 mb-1"
            >
              Nome da Criança no Documento
            </label>
            <input
              id="modal_child_name"
              type="text"
              value={resolvedChildName}
              onChange={(e) => setCustomChildName(e.target.value)}
              placeholder="Ex: Helena"
              className="w-full rounded-xl border border-amber-300/80 bg-white px-3 py-2 text-sm font-semibold text-[#1E293B] focus:border-[#15803D] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="modal_praise"
              className="block text-[11px] font-bold uppercase tracking-wide text-slate-600 mb-1"
            >
              Elogio / Conquista Especial
            </label>
            <input
              id="modal_praise"
              type="text"
              maxLength={80}
              value={resolvedPraise}
              onChange={(e) => setCustomPraise(e.target.value)}
              placeholder="Ex: aprendeu a andar de bicicleta"
              className="w-full rounded-xl border border-amber-300/80 bg-white px-3 py-2 text-sm font-semibold text-[#1E293B] focus:border-[#15803D] focus:outline-none"
            />
          </div>
        </div>

        {/* Live Document Preview */}
        <div className="mt-4">
          {activeTab === 'certificate' ? (
            <div className="rounded-2xl bg-gradient-to-br from-[#FFFDF9] via-[#FDF6E7] to-[#F7EAD2] p-3 sm:p-4 border-2 border-[#B45309] shadow-lg">
              <div className="rounded-xl border border-dashed border-[#D97706] p-4 sm:p-6 text-center space-y-3 bg-white/55">
                <span className="inline-block rounded-full bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-[#991B1B] px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#FEF3C7] border border-[#F59E0B]">
                  Oficina Oficial do Polo Norte • Lista de Ouro 2026
                </span>

                <div>
                  <h4 className="font-display text-xl sm:text-3xl font-extrabold text-[#991B1B] leading-tight">
                    Certificado de Bom Comportamento
                  </h4>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#B45309] mt-0.5">
                    Registro Especial do Livro Mágico
                  </p>
                </div>

                {data.childPhotoUrl ? (
                  <div className="flex flex-col items-center">
                    <img
                      src={data.childPhotoUrl}
                      alt={`Foto de ${resolvedChildName}`}
                      className="h-16 w-16 rounded-full object-cover border-2 border-[#D97706] shadow-md"
                    />
                  </div>
                ) : (
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-[#D97706] border border-[#F59E0B]">
                    <Award className="h-6 w-6" />
                  </div>
                )}

                <div>
                  <p className="text-xs text-slate-500">
                    Este documento real certifica com muita alegria que
                  </p>
                  <p className="mt-1 inline-block border-b-2 border-[#F59E0B] px-5 pb-1 font-display text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
                    {resolvedChildName || 'Pequena Estrela'}
                  </p>
                </div>

                <div className="mx-auto max-w-xl rounded-xl bg-white/85 px-4 py-3 border border-amber-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Conquistou seu lugar de honra na{' '}
                  <strong>Lista de Ouro de Natal 2026</strong>, reconhecido
                  diretamente pelo Papai Noel porque{' '}
                  <strong className="text-[#15803D]">
                    {resolvedPraise || 'brilhou com alegria e carinho'}
                  </strong>
                  , enchendo de orgulho o coração de{' '}
                  <strong>{resolvedParentName}</strong>.
                </div>

                <div className="pt-2 flex items-end justify-between gap-2 text-[10px] sm:text-xs text-slate-500">
                  <div className="w-28 sm:w-36 border-t border-slate-300 pt-1 font-bold uppercase tracking-wider">
                    Papai Noel
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#991B1B] text-[#FEF3C7] font-display font-bold text-xs border-2 border-[#FCD34D] shadow-sm">
                      S.C.
                    </span>
                    <span className="mt-1 font-mono text-[9px] text-slate-500">
                      {resolvedOrderId}
                    </span>
                  </div>
                  <div className="w-28 sm:w-36 border-t border-slate-300 pt-1 font-bold uppercase tracking-wider">
                    Bernard • Duende
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              className="rounded-2xl p-2 sm:p-2.5 shadow-lg"
              style={{
                background:
                  'repeating-linear-gradient(135deg, #B91C1C 0px, #B91C1C 12px, #FFFDF9 12px, #FFFDF9 20px, #15803D 20px, #15803D 32px, #FFFDF9 32px, #FFFDF9 40px)',
              }}
            >
              <div className="rounded-xl bg-[#FFFDF9] p-4 sm:p-6 border border-amber-200 space-y-3 text-left">
                <div className="flex items-start justify-between gap-3 border-b border-amber-100 pb-3">
                  <div>
                    <h4 className="font-display text-lg sm:text-xl font-extrabold text-[#991B1B]">
                      Correio Expresso do Polo Norte
                    </h4>
                    <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                      Carta Oficial Assinada pelo Papai Noel
                    </p>
                  </div>
                  <span className="rounded-lg border-2 border-dashed border-[#B91C1C] bg-amber-50 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[#B91C1C] -rotate-2">
                    Via Trenó • Dez 2026
                  </span>
                </div>

                <p className="font-display text-lg sm:text-xl font-bold text-[#B91C1C]">
                  Ho, ho, ho! Querido(a) {resolvedChildName || 'Pequena Estrela'},
                </p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Fiz uma pausa especial na frente da lareira da minha oficina
                  para escrever esta carta! Quando abri meu{' '}
                  <strong>Livro Mágico de Ouro</strong>, os olhos das renas até
                  brilharam ao saber por <strong>{resolvedParentName}</strong> que:
                </p>
                <div className="rounded-r-xl border-l-4 border-[#D97706] bg-amber-50/80 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1E293B]">
                  “Você{' '}
                  <strong className="text-[#15803D]">
                    {resolvedPraise || 'brilhou com alegria e carinho'}
                  </strong>
                  !”
                </div>
                <p className="rounded-xl bg-emerald-50/80 border border-emerald-200 px-3.5 py-2 text-[11px] sm:text-xs text-[#166534]">
                  <strong>P.S. Secreto do Noel:</strong> Não se esqueça de dormir
                  cedo na véspera de Natal! O Rudolph já conferiu a rota da sua
                  casa. 🦌✨
                </p>

                <div className="pt-2 border-t border-amber-100 flex items-end justify-between text-xs text-slate-500">
                  <div>
                    <p>Com todo o meu carinho,</p>
                    <p className="font-display text-lg font-extrabold italic text-[#991B1B]">
                      Papai Noel
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">
                    {resolvedOrderId}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => printOrSaveAsPdf(activeTab, liveData)}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#15803D] px-5 py-3.5 text-sm font-extrabold text-white shadow-lg hover:bg-[#166534] active:scale-[0.99] transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Baixar / Salvar em PDF (A4)
          </button>

          <button
            type="button"
            onClick={() => downloadDocumentHtml(activeTab, liveData)}
            className="sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-[#1E293B] border border-amber-300 hover:bg-amber-50 transition-all cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#D97706]" />
            Baixar Arquivo Digital
          </button>
        </div>
      </div>
    </div>
  );
};
