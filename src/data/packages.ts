import type { PackageOption } from '../types';

export const PACKAGES: PackageOption[] = [
  {
    id: 'Basico',
    name: 'Pacote Básico',
    subtitle: 'Ideal para encantar com uma mensagem especial',
    price: 29.9,
    priceFormatted: 'R$ 29,90',
    oldPriceFormatted: 'R$ 49,90',
    duration: '35 segundos',
    features: [
      'Vídeo 3D personalizado (35s)',
      'Papai Noel chama pelo nome',
      '1 elogio especial personalizado',
      'Entrega rápida no WhatsApp em até 15 min',
    ],
    includesPhotoBook: false,
    includesCertificate: false,
    maxChildren: 1,
  },
  {
    id: 'Magico',
    name: 'Pacote Mágico',
    subtitle: 'A experiência completa da Oficina do Polo Norte',
    price: 49.9,
    priceFormatted: 'R$ 49,90',
    oldPriceFormatted: 'R$ 89,90',
    badge: 'MAIS ESCOLHIDO',
    duration: '45 segundos',
    features: [
      'Vídeo 3D completo em alta definição (45s)',
      'Papai Noel chama pelo nome',
      '2 elogios personalizados emocionantes',
      'Foto da criança no Livro Mágico do Noel',
      'Certificado Oficial de Bom Comportamento (PDF)',
    ],
    includesPhotoBook: true,
    includesCertificate: true,
    maxChildren: 1,
  },
  {
    id: 'Irmaos',
    name: 'Pacote Irmãos / Família',
    subtitle: 'Para unir irmãos, primos ou toda a turminha',
    price: 69.9,
    priceFormatted: 'R$ 69,90',
    oldPriceFormatted: 'R$ 119,90',
    duration: 'Até 60 segundos',
    features: [
      'Vídeo para até 3 crianças juntas',
      'Nomes e elogios individuais no vídeo',
      'Fotos das crianças no Livro Mágico',
      'Certificados Oficiais em PDF para cada uma',
      'Prioridade máxima na entrega via WhatsApp',
    ],
    includesPhotoBook: true,
    includesCertificate: true,
    maxChildren: 3,
  },
];

export const SUGESTOES_ELOGIO: string[] = [
  'ajudou muito a mamãe',
  'aprendeu a andar de bicicleta',
  'foi super obediente na escola',
  'comeu todos os legumes',
];

export interface TestimonialItem {
  id: string;
  parentName: string;
  childInfo: string;
  city: string;
  timeAgo: string;
  quote: string;
  verifiedLabel: string;
}

export const DEPOIMENTOS: TestimonialItem[] = [
  {
    id: 'dep-1',
    parentName: 'Camila Ferreira',
    childInfo: 'Mãe do Pedro (5 anos)',
    city: 'São Paulo, SP',
    timeAgo: 'há 2 horas via WhatsApp',
    quote:
      'Gente, eu chorei junto! Quando o Papai Noel abriu o Livro Mágico com a foto do Pedro e falou que ele aprendeu a andar de bicicleta, ele ficou paralisado olhando pra TV. Melhor compra do Natal!',
    verifiedLabel: 'Pacote Mágico',
  },
  {
    id: 'dep-2',
    parentName: 'Rafael Oliveira',
    childInfo: 'Pai da Sofia e do Lucas',
    city: 'Belo Horizonte, MG',
    timeAgo: 'ontem à noite',
    quote:
      'Pedi o Pacote Irmãos e em menos de 10 minutos já estava no meu WhatsApp. A pronúncia dos nomes ficou perfeita e o certificado em PDF já está impresso pra colocar embaixo da árvore.',
    verifiedLabel: 'Pacote Irmãos',
  },
  {
    id: 'dep-3',
    parentName: 'Juliana Costa',
    childInfo: 'Mãe da Helena (4 anos)',
    city: 'Curitiba, PR',
    timeAgo: 'há 3 dias',
    quote:
      'A qualidade 3D parece filme da Disney mesmo, não tem nada a ver com aqueles vídeos robóticos. A Helena assiste todo dia pedindo pra mostrar pro vovô e pra vovó!',
    verifiedLabel: 'Pacote Mágico',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Em quanto tempo recebo o vídeo?',
    answer:
      'Após a confirmação do pagamento (que no Pix é imediata), nossa equipe mágica no Polo Norte gera e envia o vídeo personalizado diretamente para o seu WhatsApp em até 15 minutos!',
  },
  {
    id: 'faq-2',
    question: 'Como recebo o arquivo?',
    answer:
      'Você recebe o vídeo em formato MP4 (compatível com qualquer celular, WhatsApp, TV Smart e computador) direto no WhatsApp informado no formulário. Nos pacotes Mágico e Família, o Certificado Oficial de Bom Comportamento em PDF vai junto na mesma mensagem.',
  },
  {
    id: 'faq-3',
    question: 'Posso colocar mais de um filho no mesmo vídeo?',
    answer:
      'Sim! Selecionando o Pacote Irmãos / Família (R$ 69,90), você pode incluir até 3 crianças no mesmo vídeo, com o Papai Noel chamando cada uma pelo nome e fazendo elogios individuais.',
  },
  {
    id: 'faq-4',
    question: 'E se o nome do meu filho tiver pronúncia diferente?',
    answer:
      'Pensamos exatamente nisso! No formulário logo abaixo temos um campo específico de "Pronúncia" (ex: Cauã — lê-se Cauãn, ou Esther — lê-se Estér). Assim garantimos que o Papai Noel fale o nome com perfeição e naturalidade.',
  },
];
