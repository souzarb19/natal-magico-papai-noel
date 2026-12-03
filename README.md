# 🎄 Natal Mágico 2026 — Vídeos Personalizados do Papai Noel 3D

Landing Page Mobile-First de alta conversão com Checkout integrado (Pix e Cartão), Order Bump, Prova Social em tempo real e integração pronta para Webhook do **n8n** + WhatsApp.

---

## ⚡ Opção 1: Abrir Instantaneamente em Qualquer Navegador (Sem Instalar Nada)

Se você quer apenas visualizar e testar a página completa no Chrome, Edge, Firefox, Brave ou Safari:

1. Dê um duplo clique no arquivo **`natal-magico-preview.html`** (ou arraste-o para dentro do navegador).
2. Ele já contém toda a aplicação React, estilos Tailwind, imagens 3D e fluxo interativo de Checkout/Pix em um único arquivo autocontido.

---

## 💻 Opção 2: Rodar o Projeto Completo no seu PC (para editar código e acessar na rede)

### Pré-requisito
- Ter o **Node.js** (versão 18 ou superior) instalado no seu computador: https://nodejs.org

### No Windows (1 clique)
1. Extraia o arquivo ZIP (ou clone este repositório).
2. Dê um duplo clique no arquivo **`RODAR_NO_WINDOWS.bat`**.
3. Na primeira execução ele instalará as dependências (`npm install`) automaticamente e abrirá o servidor local.

### No Mac / Linux ou via Terminal
```bash
chmod +x RODAR_NO_MAC_LINUX.sh
./RODAR_NO_MAC_LINUX.sh
```
Ou manualmente:
```bash
npm install
npm run dev -- --host
```

### 🌐 Como acessar em outros navegadores e no seu celular
Após iniciar o servidor:
- **No mesmo computador (Chrome, Edge, Firefox, Brave, etc.):** abra `http://localhost:5173`
- **No celular (pela mesma rede Wi-Fi):** confira o endereço `Network: http://192.168.X.X:5173` exibido no terminal e abra no navegador do seu smartphone!

---

## 🔗 Integração com Webhook n8n, Pix e WhatsApp

Todo o fluxo de automação está pronto na pasta [`integracoes/`](./integracoes):

1. Importe [`integracoes/n8n-workflow-pedido-natal.json`](./integracoes/n8n-workflow-pedido-natal.json) no seu painel do **n8n**.
2. Siga o passo a passo em [`integracoes/GUIA-INTEGRACAO-N8N.md`](./integracoes/GUIA-INTEGRACAO-N8N.md) para configurar a variável `VITE_N8N_WEBHOOK_URL` (em um arquivo `.env`) ou colar sua URL diretamente em [`src/services/checkoutService.ts`](./src/services/checkoutService.ts).
3. Use os modelos de mensagens de entrega e recuperação de Pix em [`integracoes/scripts-vendas-whatsapp.md`](./integracoes/scripts-vendas-whatsapp.md).
