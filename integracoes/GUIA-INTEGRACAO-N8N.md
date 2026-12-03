# Guia de Integração n8n — Natal Mágico 2026

Este guia explica passo a passo como conectar o checkout do projeto **Natal Mágico** ao **n8n** para automatizar a geração de cobrança Pix (Mercado Pago ou Asaas), a criação do roteiro personalizado do Papai Noel (OpenAI) e o envio do vídeo pronto no WhatsApp (Evolution API ou Z-API).

---

## Visão Geral do Fluxo

1. O responsável preenche o formulário de personalização no frontend e clica em finalizar pedido.
2. O serviço [`src/services/checkoutService.ts`](../src/services/checkoutService.ts) realiza automaticamente:
   - Captura dos parâmetros UTM da URL (`utm_source`, `utm_medium`, `utm_campaign`) via `getUtmParams()`.
   - Geração do identificador único do pedido (`NOEL-2026-XXXX`) via `generateOrderId()`.
   - Geração da string **Pix Copia e Cola EMV (BR Code)** com CRC16-CCITT válido via `generatePixPayload()`.
   - Envio do payload JSON enriquecido para o Webhook do n8n configurado em `VITE_N8N_WEBHOOK_URL` (sem travar a experiência do usuário caso esteja em modo demo/offline).
   - Gravação local do histórico de pedidos em `localStorage` sob a chave `'natal_magico_pedidos'`.
3. No **n8n**, o workflow `integracoes/n8n-workflow-pedido-natal.json` recebe o pedido e executa:
   - **`Webhook Pedido Natal`** (`POST /webhook/pedido-natal`)
   - **`Switch Metodo Pagamento`** (separa `pix` de `cartao`)
   - **`Gerar Pix Mercado Pago / Asaas`** (somente para `pix`)
   - **`Gerar Roteiro Papai Noel`** (OpenAI LLM com nome, pronúncia e elogio)
   - **`Enviar Video WhatsApp`** (Evolution API ou Z-API para `whatsapp_responsavel`)
   - **`Gerar Certificado PDF`** (Converte HTML -> PDF A4 usando os templates em `integracoes/templates-pdf/`)
   - **`Enviar Certificado PDF WhatsApp`** (Entrega o Certificado Oficial em PDF no WhatsApp)

> **Templates HTML prontos para automação de PDF:**
> - [`integracoes/templates-pdf/certificado-bom-comportamento.html`](./templates-pdf/certificado-bom-comportamento.html) (A4 Paisagem com selo de cera e foto da criança)
> - [`integracoes/templates-pdf/carta-oficial-papai-noel.html`](./templates-pdf/carta-oficial-papai-noel.html) (A4 Retrato para o Order Bump)
>
> Ambos aceitam os placeholders `{{nome_crianca}}`, `{{elogio}}`, `{{nome_responsavel}}`, `{{pedido_id}}` e `{{foto_crianca}}`.

---

## Passo 1: Importar o Workflow no n8n

1. Acesse o painel do seu **n8n** (Cloud ou Self-Hosted).
2. Clique em **+ Add Workflow** (ou **Create Workflow**).
3. No menu superior direito (**`...`**), selecione **Import from File...**.
4. Escolha o arquivo:
   ```text
   integracoes/n8n-workflow-pedido-natal.json
   ```
5. Clique no nó **`Webhook Pedido Natal`** e copie a URL exibida em **Webhook URLs**:
   - **Test URL** (`/webhook-test/pedido-natal`): use enquanto estiver clicando em *Listen for Test Event*.
   - **Production URL** (`/webhook/pedido-natal`): use em produção com o workflow ativado (**Active = ON**).
6. **CORS**: O nó Webhook já vem configurado com `allowedOrigins: "*"` para aceitar requisições diretas do navegador. Caso use proxy reverso (Nginx/Traefik/Cloudflare), certifique-se de não bloquear requisições `OPTIONS` e `POST`.

---

## Passo 2: Configurar o Frontend (`.env` ou edição direta no serviço)

Você pode conectar o frontend ao n8n de duas formas:

### Opção A (Recomendada): Via variável de ambiente `.env`

1. Na raiz do projeto (`/natal-magico`), crie um arquivo `.env` (ou `.env.local`):
   ```env
   VITE_N8N_WEBHOOK_URL=https://SEU-DOMINIO-N8N.COM/webhook/pedido-natal
   # Opcional: chave Pix padrão usada na geração local do BR Code de fallback
   VITE_PIX_KEY=pix@seudominio.com.br
   ```
2. Reinicie o servidor Vite (`npm run dev`) ou gere um novo build (`npm run build`) para que o `import.meta.env.VITE_N8N_WEBHOOK_URL` seja carregado.

> **Importante:** O arquivo `.env.local` é ignorado pelo Git (`.gitignore` contém `*.local`). Nunca versione tokens secretos no frontend.

### Opção B: Editar diretamente `src/services/checkoutService.ts`

Se preferir hardcodar a URL diretamente em modo rápido/teste:
1. Abra `src/services/checkoutService.ts`.
2. Localize o bloco comentado dentro de `submitOrderToWebhook`:
   ```ts
   // try {
   //   const response = await fetch('https://SEU-WEBHOOK-N8N.COM/webhook/pedido-natal', {
   //     method: 'POST',
   //     headers: {
   //       'Content-Type': 'application/json',
   //     },
   //     body: JSON.stringify(enrichedPayload),
   //   });
   // ...
   ```
3. Descomente o bloco e substitua `https://SEU-WEBHOOK-N8N.COM/webhook/pedido-natal` pela URL real do seu webhook n8n.

### Estrutura do Payload Enviado ao n8n

O nó `Webhook Pedido Natal` receberá o JSON dentro de `$json.body`:

```json
{
  "pedido_id": "NOEL-2026-A7K2",
  "pacote_selecionado": "Magico",
  "valor_total": 49.9,
  "order_bump_ativo": true,
  "valor_order_bump": 19.9,
  "nome_responsavel": "Ana Paula Silva",
  "whatsapp_responsavel": "(11) 99999-9999",
  "nome_crianca": "Cauã",
  "pronuncia": "Cauãn",
  "elogio": "ajudou muito a mamãe e foi super obediente",
  "foto_crianca": "data:image/jpeg;base64,...",
  "foto_nome_arquivo": "caua.jpg",
  "metodo_pagamento": "pix",
  "utm_source": "meta",
  "utm_medium": "cpc",
  "utm_campaign": "natal_2026",
  "criado_em": "2026-12-03T17:30:00.000Z"
}
```

---

## Passo 3: Conectar Gateway Pix (Mercado Pago ou Asaas)

Abra o nó **`Gerar Pix Mercado Pago / Asaas`** no n8n e escolha o gateway de sua preferência:

### Opção A: Mercado Pago (Configuração padrão do nó)

1. Acesse o [Painel de Desenvolvedores do Mercado Pago](https://www.mercadopago.com.br/developers/panel) e copie seu **Access Token de Produção** (começa com `APP_USR-...`).
2. No nó **`Gerar Pix Mercado Pago / Asaas`**:
   - **Method:** `POST`
   - **URL:** `https://api.mercadopago.com/v1/payments`
   - **Header `Authorization`:** substitua `SEU_ACCESS_TOKEN_MERCADOPAGO_OU_ASAAS` por `Bearer APP_USR-SEU-TOKEN-AQUI`.
   - **Header `X-Idempotency-Key`:** já está configurado como `={{$json.body.pedido_id}}` (exigido pelo Mercado Pago).
3. O campo `transaction_amount` já usa dinamicamente `{{$json.body.valor_total}}`.
4. A resposta do Mercado Pago retornará o código Pix oficial em:
   - `point_of_interaction.transaction_data.qr_code` (Copia e Cola)
   - `point_of_interaction.transaction_data.qr_code_base64` (Imagem QR Code)

### Opção B: Asaas

1. No painel da **Asaas** (Sandbox ou Produção), gere sua chave de API em *Integrações > Chaves de API*.
2. No Asaas, é necessário informar um `customer` (ID do cliente criado previamente via `POST /v3/customers`). Você pode adicionar um nó HTTP Request antes para buscar/criar o cliente pelo nome/WhatsApp.
3. No nó **`Gerar Pix Mercado Pago / Asaas`**, altere:
   - **URL:** `https://api.asaas.com/v3/payments` (ou `https://sandbox.asaas.com/api/v3/payments` para testes)
   - **Headers:** remova `Authorization` e `X-Idempotency-Key`, e adicione:
     - `access_token`: `$aact_SUA_CHAVE_ASAAS`
     - `Content-Type`: `application/json`
   - **JSON Body:**
     ```json
     {
       "customer": "{{$json.asaas_customer_id}}",
       "billingType": "PIX",
       "value": {{$json.body.valor_total}},
       "dueDate": "{{$now.format('yyyy-MM-dd')}}",
       "description": "Video Papai Noel - Pedido {{$json.body.pedido_id}}",
       "externalReference": "{{$json.body.pedido_id}}"
     }
     ```
4. Em seguida, chame `GET https://api.asaas.com/v3/payments/{{$json.id}}/pixQrCode` para obter `payload` (Copia e Cola) e `encodedImage`.

> **Dica de Produção (Confirmação Assíncrona de Pix):**
> No workflow importado, o fluxo continua diretamente após gerar o Pix para facilitar seus testes ponta a ponta. Em produção real, divida em dois fluxos:
> 1. **Fluxo 1:** Recebe o pedido do site, gera o Pix no Mercado Pago/Asaas e salva o pedido como `aguardando_pagamento` (ex: Supabase/Airtable/Google Sheets).
> 2. **Fluxo 2:** Escuta o **Webhook de Pagamento Aprovado** do Mercado Pago (`action: "payment.updated"`) ou Asaas (`event: "PAYMENT_RECEIVED"`), consulta os dados do pedido pelo `external_reference` (`pedido_id`) e dispara o roteiro + renderização + envio no WhatsApp.

---

## Passo 4: Configurar OpenAI (`Gerar Roteiro Papai Noel`)

1. No n8n, vá em **Credentials > Add Credential > OpenAi** e cole sua `API Key` da OpenAI.
2. Abra o nó **`Gerar Roteiro Papai Noel`** e selecione a credencial criada.
3. O nó já injeta automaticamente:
   - Nome da criança (`nome_crianca`)
   - Guia de pronúncia (`pronuncia`)
   - Elogio principal (`elogio`)
   - Indicador se há foto para o Livro Mágico (`foto_crianca`) e bônus (`order_bump_ativo`)
4. **Próximo passo opcional (Renderização do Vídeo):** Entre `Gerar Roteiro Papai Noel` e `Enviar Video WhatsApp`, adicione um nó HTTP Request para o seu motor de voz/vídeo (ex: ElevenLabs + HeyGen / Creatomate / Shotstack / servidor FFmpeg) e passe a URL do `.mp4` gerada para o campo `"media"` do próximo nó.

---

## Passo 5: Conectar WhatsApp (Evolution API ou Z-API)

Abra o nó **`Enviar Video WhatsApp`** e configure conforme sua API de WhatsApp:

### Opção A: Evolution API (Configuração padrão do nó)

1. Substitua na **URL**:
   ```text
   https://SUA-EVOLUTION-API.COM/message/sendMedia/SUA_INSTANCIA
   ```
   pelo endereço real do seu servidor Evolution API e o nome da instância conectada.
2. No header `apikey`, informe sua Global API Key ou Instance Token.
3. O campo `number` já formata o WhatsApp removendo parênteses, espaços e traços e adicionando o DDI `55` automaticamente:
   ```text
   55{{($json.body?.whatsapp_responsavel || $('Webhook Pedido Natal').item.json.body.whatsapp_responsavel).replace(/\D/g, '')}}
   ```
4. Substitua `"media"` pela URL pública do vídeo `.mp4` gerado.

### Opção B: Z-API

1. Altere a **URL** para:
   ```text
   https://api.z-api.io/instances/SUA_INSTANCIA/token/SEU_TOKEN/send-video
   ```
2. Nos **Headers**, substitua `apikey` por:
   - `Client-Token`: `SEU_CLIENT_TOKEN_DA_CONTA_ZAPI`
3. No **JSON Body**, ajuste para o formato da Z-API:
   ```json
   {
     "phone": "55{{($json.body?.whatsapp_responsavel || $('Webhook Pedido Natal').item.json.body.whatsapp_responsavel).replace(/\D/g, '')}}",
     "video": "https://URL-DO-VIDEO-GERADO.MP4",
     "caption": "🎄 Ho, ho, ho! O vídeo do Papai Noel para {{$json.body?.nome_crianca || $('Webhook Pedido Natal').item.json.body.nome_crianca}} chegou!"
   }
   ```

---

## Passo 6: Checklist de Testes

1. **Testar captura de UTMs no navegador:**
   Acesse a aplicação com parâmetros UTM na URL:
   ```text
   http://localhost:5173/?utm_source=instagram&utm_medium=stories&utm_campaign=natal2026
   ```
2. **Testar envio direto no Webhook n8n via cURL:**
   ```bash
   curl -X POST https://SEU-DOMINIO-N8N.COM/webhook-test/pedido-natal \
     -H "Content-Type: application/json" \
     -d '{
       "pedido_id": "NOEL-2026-TEST",
       "pacote_selecionado": "Magico",
       "valor_total": 49.9,
       "order_bump_ativo": false,
       "nome_responsavel": "Maria Teste",
       "whatsapp_responsavel": "(11) 99999-8888",
       "nome_crianca": "Lucas",
       "pronuncia": "Lúcas",
       "elogio": "ajudou muito em casa",
       "metodo_pagamento": "pix",
       "utm_source": "instagram",
       "utm_medium": "stories",
       "utm_campaign": "natal2026",
       "criado_em": "2026-12-03T18:00:00.000Z"
     }'
   ```
3. **Verificar persistência local:**
   Após enviar um pedido pelo checkout, abra o DevTools do navegador (`F12` > **Application** > **Local Storage**) e confira a chave `natal_magico_pedidos`.
