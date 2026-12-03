export interface OrderBumpOffer {
  id: 'carta_audio_noel';
  badge: string;
  title: string;
  description: string;
  price: number;
  priceFormatted: string;
  oldPriceFormatted: string;
  highlights: string[];
}

export interface SocialProofNotification {
  id: string;
  parentName: string;
  city: string;
  packageName: string;
  childName: string;
  timeAgo: string;
}

export interface UrgencyCopy {
  bannerBadge: string;
  bannerText: string;
  bannerSubtext: string;
  checkoutUrgency: string;
  checkoutSubtext: string;
  deliveryPromise: string;
  guaranteeNote: string;
}

export const ORDER_BUMP_OFFER: OrderBumpOffer = {
  id: 'carta_audio_noel',
  badge: 'OFERTA EXCLUSIVA NO CHECKOUT',
  title:
    '🎄 Adicionar Carta Oficial do Polo Norte (PDF) + Áudio Surpresa de Bom Dia no WhatsApp',
  description:
    'Deixe a véspera de Natal ainda mais inesquecível! Além do vídeo, você recebe uma Carta Oficial ilustrada e assinada pelo Papai Noel (em PDF de alta resolução para imprimir e colocar junto ao presente) + um Áudio Surpresa exclusivo de Bom Dia do Noel para dar play no WhatsApp assim que a criança acordar.',
  price: 9.9,
  priceFormatted: '+ R$ 9,90',
  oldPriceFormatted: 'R$ 24,90',
  highlights: [
    'Carta Oficial ilustrada e assinada pelo Papai Noel (PDF pronto para imprimir)',
    'Áudio Surpresa de Bom Dia do Noel para emocionar no WhatsApp logo cedo',
    'Entrega imediata junto com o seu pedido — economia de 60% só nesta tela',
  ],
};

export const SOCIAL_PROOF_NOTIFICATIONS: SocialProofNotification[] = [
  {
    id: 'sp-1',
    parentName: 'Mariana Almeida',
    city: 'Rio de Janeiro, RJ',
    packageName: 'Pacote Mágico',
    childName: 'Miguel',
    timeAgo: 'agora mesmo',
  },
  {
    id: 'sp-2',
    parentName: 'Fernanda Santos',
    city: 'Porto Alegre, RS',
    packageName: 'Pacote Irmãos / Família',
    childName: 'Alice e Bernardo',
    timeAgo: 'há 3 minutos',
  },
  {
    id: 'sp-3',
    parentName: 'Lucas Nascimento',
    city: 'Salvador, BA',
    packageName: 'Pacote Mágico',
    childName: 'Laura',
    timeAgo: 'há 5 minutos',
  },
  {
    id: 'sp-4',
    parentName: 'Patrícia Mendes',
    city: 'Campinas, SP',
    packageName: 'Pacote Básico',
    childName: 'Gael',
    timeAgo: 'há 8 minutos',
  },
  {
    id: 'sp-5',
    parentName: 'Thiago Barbosa',
    city: 'Goiânia, GO',
    packageName: 'Pacote Irmãos / Família',
    childName: 'Heitor e Valentina',
    timeAgo: 'há 11 minutos',
  },
  {
    id: 'sp-6',
    parentName: 'Beatriz Azevedo',
    city: 'Fortaleza, CE',
    packageName: 'Pacote Mágico',
    childName: 'Theo',
    timeAgo: 'há 14 minutos',
  },
];

export const URGENCY_COPY: UrgencyCopy = {
  bannerBadge: 'Lote Especial de Natal 2026',
  bannerText:
    '🎄 Edição de Natal 2026: Receba o vídeo personalizado no seu WhatsApp em até 15 minutos!',
  bannerSubtext:
    'Lote promocional com vagas limitadas para entrega expressa hoje na Oficina do Polo Norte.',
  checkoutUrgency:
    'Restam poucas vagas na Oficina do Polo Norte para entrega em 15 min hoje',
  checkoutSubtext:
    'Produção priorizada assim que o pagamento é confirmado — evite a fila de última hora.',
  deliveryPromise:
    'Envio imediato no seu WhatsApp em até 15 minutos após a confirmação do pagamento.',
  guaranteeNote:
    'Garantia mágica de 7 dias: se precisar ajustar qualquer pronúncia, refazemos sem custo.',
};
