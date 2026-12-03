import type { CheckoutFormData, CheckoutSubmissionResult } from '../types';

export interface UtmParams {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
}

const ORDERS_STORAGE_KEY = 'natal_magico_pedidos';
const ALPHANUMERIC_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const DEFAULT_PIX_KEY = 'pix@oficinapapainoel.com.br';
const MERCHANT_NAME = 'OFICINA PAPAI NOEL 3D';
const MERCHANT_CITY = 'SAO PAULO';

/**
 * Captura os parâmetros UTM (utm_source, utm_medium, utm_campaign)
 * presentes na query string atual da URL.
 */
export function getUtmParams(): UtmParams {
  if (typeof window === 'undefined') {
    return {
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
    };
  }

  const params = new URLSearchParams(window.location.search);

  const readParam = (key: string): string | null => {
    const value = params.get(key)?.trim();
    return value && value.length > 0 ? value : null;
  };

  return {
    utm_source: readParam('utm_source'),
    utm_medium: readParam('utm_medium'),
    utm_campaign: readParam('utm_campaign'),
  };
}

/**
 * Gera um identificador único de pedido no formato NOEL-2026-XXXX
 * com 4 caracteres alfanuméricos aleatórios em maiúsculas.
 */
export function generateOrderId(): string {
  const length = 4;
  let suffix = '';

  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.getRandomValues === 'function'
  ) {
    const randomBytes = new Uint8Array(length);
    globalThis.crypto.getRandomValues(randomBytes);
    for (let i = 0; i < length; i++) {
      suffix += ALPHANUMERIC_CHARS[randomBytes[i] % ALPHANUMERIC_CHARS.length];
    }
  } else {
    for (let i = 0; i < length; i++) {
      suffix +=
        ALPHANUMERIC_CHARS[
          Math.floor(Math.random() * ALPHANUMERIC_CHARS.length)
        ];
    }
  }

  return `NOEL-2026-${suffix}`;
}

function formatEmvField(tag: string, value: string): string {
  const length = String(value.length).padStart(2, '0');
  return `${tag}${length}${value}`;
}

function sanitizeAscii(value: string, maxLength: number): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Calcula o checksum CRC16-CCITT (polinômio 0x1021, inicial 0xFFFF)
 * exigido pelo padrão BR Code (EMV QRCPS-MPM) do Banco Central.
 */
function calculateCrc16Ccitt(payload: string): string {
  let crc = 0xffff;

  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Gera uma string EMV Pix Copia e Cola dinâmica no padrão BR Code
 * contendo o valor exato com 2 casas decimais, o pedido_id no campo txid
 * e checksum CRC16-CCITT válido.
 */
export function generatePixPayload(order: CheckoutFormData): string {
  const rawPixKey = import.meta.env?.VITE_PIX_KEY;
  const pixKey =
    typeof rawPixKey === 'string' && rawPixKey.trim().length > 0
      ? sanitizeAscii(rawPixKey, 77)
      : DEFAULT_PIX_KEY;

  const numericAmount =
    typeof order.valor_total === 'number' &&
    Number.isFinite(order.valor_total) &&
    order.valor_total > 0
      ? order.valor_total
      : 0;
  const formattedAmount = numericAmount.toFixed(2);

  const rawOrderId = order.pedido_id?.trim() || 'NOEL-2026-PIX';
  const txId =
    rawOrderId
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9-]/g, '')
      .slice(0, 25) || 'NOEL-2026-PIX';

  const merchantAccountInfo =
    formatEmvField('00', 'br.gov.bcb.pix') + formatEmvField('01', pixKey);

  const additionalData = formatEmvField('05', txId);

  const payloadWithoutCrc =
    formatEmvField('00', '01') +
    formatEmvField('26', merchantAccountInfo) +
    formatEmvField('52', '0000') +
    formatEmvField('53', '986') +
    formatEmvField('54', formattedAmount) +
    formatEmvField('58', 'BR') +
    formatEmvField('59', MERCHANT_NAME) +
    formatEmvField('60', MERCHANT_CITY) +
    formatEmvField('62', additionalData) +
    '6304';

  const crc = calculateCrc16Ccitt(payloadWithoutCrc);
  return `${payloadWithoutCrc}${crc}`;
}

/**
 * Enriquece o pedido com pedido_id e UTMs, gera o Pix Copia e Cola,
 * dispara o payload para o Webhook do n8n (quando configurado) e
 * persiste uma cópia local no localStorage.
 */
export async function submitOrderToWebhook(
  formData: CheckoutFormData,
): Promise<CheckoutSubmissionResult> {
  const utms = getUtmParams();
  const pedido_id = formData.pedido_id?.trim() || generateOrderId();

  const enrichedPayload: CheckoutFormData = {
    ...formData,
    pedido_id,
    criado_em: formData.criado_em || new Date().toISOString(),
    utm_source: formData.utm_source ?? utms.utm_source,
    utm_medium: formData.utm_medium ?? utms.utm_medium,
    utm_campaign: formData.utm_campaign ?? utms.utm_campaign,
  };

  const pix_copia_e_cola = generatePixPayload(enrichedPayload);
  const status: CheckoutSubmissionResult['status'] =
    enrichedPayload.metodo_pagamento === 'pix'
      ? 'aguardando_pagamento'
      : 'aprovado';

  const rawWebhookUrl = import.meta.env?.VITE_N8N_WEBHOOK_URL;
  const webhookUrl =
    typeof rawWebhookUrl === 'string' ? rawWebhookUrl.trim() : '';

  let webhook_dispatched = false;

  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(enrichedPayload),
      });

      if (response.ok) {
        webhook_dispatched = true;
      } else {
        console.warn(
          `Webhook n8n respondeu com status ${response.status}:`,
          response.statusText,
        );
      }
    } catch (error) {
      console.error('Falha ao enviar pedido para o webhook n8n:', error);
    }
  }

  // =========================================================================
  // INTEGRAÇÃO N8N DIRETA (OPCIONAL):
  // Caso não utilize a variável de ambiente VITE_N8N_WEBHOOK_URL no .env,
  // descomente o bloco abaixo e substitua pela URL real do seu Webhook n8n.
  // =========================================================================
  // try {
  //   const response = await fetch('https://SEU-WEBHOOK-N8N.COM/webhook/pedido-natal', {
  //     method: 'POST',
  //     headers: {
  //       'Content-Type': 'application/json',
  //     },
  //     body: JSON.stringify(enrichedPayload),
  //   });
  //   if (response.ok) {
  //     webhook_dispatched = true;
  //   } else {
  //     console.warn('Webhook n8n respondeu com erro:', response.status);
  //   }
  // } catch (error) {
  //   console.error('Falha na comunicação com o webhook:', error);
  // }

  if (
    typeof window !== 'undefined' &&
    typeof window.localStorage !== 'undefined'
  ) {
    const orderRecord = {
      ...enrichedPayload,
      pix_copia_e_cola,
      status,
      webhook_dispatched,
    };

    try {
      const rawExisting = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      const parsed: unknown = rawExisting ? JSON.parse(rawExisting) : [];
      const ordersList = Array.isArray(parsed) ? [...parsed] : [];
      ordersList.push(orderRecord);
      window.localStorage.setItem(
        ORDERS_STORAGE_KEY,
        JSON.stringify(ordersList),
      );
    } catch (storageError) {
      console.warn(
        'Não foi possível salvar o pedido completo no localStorage:',
        storageError,
      );
      try {
        const rawExisting = window.localStorage.getItem(ORDERS_STORAGE_KEY);
        const parsed: unknown = rawExisting ? JSON.parse(rawExisting) : [];
        const ordersList = Array.isArray(parsed) ? [...parsed] : [];
        ordersList.push({
          ...orderRecord,
          foto_crianca: orderRecord.foto_crianca
            ? '[anexo_omitido_por_limite_localStorage]'
            : null,
        });
        window.localStorage.setItem(
          ORDERS_STORAGE_KEY,
          JSON.stringify(ordersList),
        );
      } catch {
        // Ignora caso o armazenamento local esteja bloqueado no navegador
      }
    }
  }

  return {
    success: true,
    pedido_id,
    pix_copia_e_cola,
    status,
    webhook_dispatched,
  };
}
