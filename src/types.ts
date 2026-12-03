export type PackageId = 'Basico' | 'Magico' | 'Irmaos';

export type PaymentMethod = 'pix' | 'cartao';

export interface PackageOption {
  id: PackageId;
  name: string;
  subtitle: string;
  price: number;
  priceFormatted: string;
  oldPriceFormatted: string;
  badge?: string;
  duration: string;
  features: string[];
  includesPhotoBook: boolean;
  includesCertificate: boolean;
  maxChildren: number;
}

export interface CheckoutFormData {
  pacote_selecionado: PackageId;
  valor_total: number;
  nome_responsavel: string;
  whatsapp_responsavel: string;
  nome_crianca: string;
  pronuncia?: string;
  elogio: string;
  foto_crianca?: string | null;
  foto_nome_arquivo?: string | null;
  metodo_pagamento: PaymentMethod;
  criado_em: string;
  order_bump_ativo?: boolean;
  valor_order_bump?: number;
  pedido_id?: string;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
}

export interface CheckoutSubmissionResult {
  success: boolean;
  pedido_id: string;
  pix_copia_e_cola: string;
  status: 'aguardando_pagamento' | 'aprovado' | 'erro';
  webhook_dispatched: boolean;
}
