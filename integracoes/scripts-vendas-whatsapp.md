# Scripts de Vendas, Entrega e Pós-Venda — WhatsApp (Natal Mágico 2026)

Playbook oficial de mensagens para automação via **n8n + WhatsApp (Evolution API / Z-API / Cloud API)** ou atendimento humano da **Oficina Mágica do Papai Noel**.

> **Diretriz de Tom de Voz:** caloroso, encantador, humano e confiável — pensado para pais, mães e familiares que estão preparando uma surpresa inesquecível para as crianças.

---

## Variáveis Dinâmicas Disponíveis

| Variável | Descrição | Exemplo |
| --- | --- | --- |
| `{{nome_responsavel}}` | Nome do pai, mãe ou familiar | `Ana Paula` |
| `{{nome_crianca}}` | Nome da(s) criança(s) | `Lucas` ou `Pedro e Sofia` |
| `{{link_video}}` | URL direta para assistir/baixar o vídeo MP4 | `https://...` |
| `{{link_certificado}}` | URL do Certificado Oficial em PDF | `https://...` |
| `{{pix_copia_e_cola}}` | Código Pix Copia e Cola gerado no pedido | `000201...` |
| `{{link_checkout}}` | Link para finalizar ou gerar novo pagamento | `https://...` |

---

## 1. Script de Entrega do Vídeo Personalizado

### 1.1 Entrega Principal — Pacote Mágico / Pacote Irmãos (com Vídeo + Certificado)
*Disparar imediatamente após a renderização concluída (meta: até 15 minutos após a confirmação do pagamento).*

```text
Ho, ho, ho! 🎅✨ Olá, *{{nome_responsavel}}*!

Os duendes acabaram de finalizar uma entrega muito especial aqui na Oficina do Polo Norte! O vídeo personalizado para *{{nome_crianca}}* ficou pronto e está emocionante! 🎄❤️

🎬 *Assista e baixe o vídeo aqui:*
{{link_video}}

📜 *Certificado Oficial de Bom Comportamento (PDF para imprimir):*
{{link_certificado}}

💡 *Dica mágica antes de mostrar:*
1. Assista ao vídeo primeiro longe da criança para conferir cada detalhe.
2. Deixe o celular preparado para *gravar a reação* quando der o play — o olhar de surpresa é impagável! 📸
3. Se você precisar de qualquer ajuste na pronúncia ou nos detalhes, é só responder esta mensagem que nossa equipe refaz com todo carinho.

Desejamos um Natal iluminado e cheio de magia para toda a sua família! ✨🎁
```

### 1.2 Variação — Pacote Básico (sem Certificado PDF)
*Usar quando `pacote_selecionado === 'Basico'` e sem Order Bump.*

```text
Ho, ho, ho! 🎅✨ Olá, *{{nome_responsavel}}*!

A magia acabou de sair do forno aqui na Oficina do Polo Norte! O vídeo personalizado do Papai Noel para *{{nome_crianca}}* já está prontinho! 🎄❤️

🎬 *Assista e salve o vídeo no seu celular:*
{{link_video}}

💡 *Dica de ouro:* assista rapidinho antes e já deixe outra câmera ou celular pronto para gravar a reação de *{{nome_crianca}}* na hora do play — vai ser uma lembrança para a vida toda!

Qualquer ajuste que precisar, estamos por aqui. Feliz Natal! ✨
```

### 1.3 Bloco Complementar — Caso tenha adquirido o Order Bump (`carta_audio_noel`)
*Anexar/enviar logo em seguida à mensagem de entrega quando o cliente tiver adicionado a Carta + Áudio Surpresa no checkout.*

```text
🎁 *BÔNUS DESBLOQUEADO NO SEU PEDIDO!*

Como você adicionou o *Kit Surpresa da Véspera de Natal*, aqui estão os seus extras mágicos para *{{nome_crianca}}*:

✉️ *Carta Oficial do Polo Norte (PDF para imprimir e colocar junto ao presente):*
{{link_carta_pdf}}

🔊 *Áudio Surpresa de Bom Dia do Papai Noel:*
*(Envie ou dê o play no arquivo de áudio abaixo na manhã de Natal!)* 🎅🎄
```

---

## 2. Sequência de Recuperação de Pix Pendente (3 Mensagens)

> **Regra de Automação (n8n):** antes de cada disparo, verificar se `status_pagamento === 'pending'`. Cancelar imediatamente os próximos disparos assim que o webhook confirmar pagamento aprovado (`paid`).

### 2.1 Disparo 1 — 5 minutos após gerar o Pix (Lembrete prestativo + Copia e Cola)
*Objetivo: ajudar quem saiu do site para abrir o app do banco ou teve dúvida na hora de colar o código.*

```text
Olá, *{{nome_responsavel}}*! Tudo bem? 🎄

Passando rapidinho para avisar que o pedido do vídeo personalizado para *{{nome_crianca}}* já está reservado na nossa fila da Oficina do Polo Norte! 🎅✨

Caso tenha fechado a tela antes de concluir o Pix no app do seu banco, deixei o código prontinho aqui para facilitar:

👇 *Pix Copia e Cola:*
{{pix_copia_e_cola}}

Assim que o pagamento for confirmado, a mágica começa na hora e você recebe o vídeo pronto *aqui mesmo no seu WhatsApp em até 15 minutos*!

Se precisar de qualquer ajuda, é só me responder por aqui. 😊
```

### 2.2 Disparo 2 — 30 minutos após gerar o Pix (Conexão emocional + Escassez ética de lote)
*Objetivo: reativar o desejo emocional da surpresa e alertar sobre a fila do lote expresso de hoje.*

```text
Oi, *{{nome_responsavel}}*! Passando com um aviso importante da Oficina do Polo Norte 🎅⏳

A vaga de *entrega expressa em até 15 minutos* que separamos para o vídeo de *{{nome_crianca}}* está quase expirando para dar lugar aos próximos pedidos do lote de hoje.

Imagina a carinha de alegria e surpresa ao ouvir o próprio Papai Noel chamando *{{nome_crianca}}* pelo nome e elogiando suas conquistas... É um momento que passa rápido na infância, mas fica guardado para sempre! ❤️

Se quiser garantir ainda dentro deste lote rápido, é só finalizar por aqui:
👉 {{link_checkout}}

Ou, se preferir parcelar em até *3x sem juros no cartão* ou tiver tido qualquer erro no banco, me avise que eu te ajudo agora mesmo!
```

### 2.3 Disparo 3 — 24 horas após gerar o Pix (Última chamada + Quebra de objeções e Garantia)
*Objetivo: recuperar indecisos com segurança, garantia de 7 dias e atendimento humano.*

```text
Olá, *{{nome_responsavel}}*! 🎄✨

Vi que o pedido do vídeo do Papai Noel para *{{nome_crianca}}* ficou pendente ontem e quis te perguntar com carinho: você ainda deseja fazer essa surpresa especial neste Natal?

Sei que na correria do dia a dia a gente acaba deixando para depois, mas pode ficar 100% tranquilo(a):
✅ Vídeo 3D com qualidade de cinema (nada robótico)
✅ Pronúncia perfeita do nome e elogio personalizado
✅ Entrega rápida aqui no WhatsApp em até 15 min
✅ *Garantia total de 7 dias* (se não emocionar, devolvemos 100% do valor)

Se quiser que eu gere um novo Pix rapidinho para você agora, é só responder *"QUERO"* aqui ou acessar o link abaixo:
👉 {{link_checkout}}

Um abraço mágico da nossa equipe! 🎅🎁
```

---

## 3. Script de Pós-Venda e Pedido de Depoimento / Vídeo de Reação

*Timing ideal: enviar entre **24h e 48h após a entrega do vídeo** (ou na manhã do dia 25/12, respeitando horário comercial).*

```text
Olá, *{{nome_responsavel}}*! Tudo bem por aí? 🎄✨

Passando aqui só para saber: *{{nome_crianca}}* já assistiu ao vídeo do Papai Noel? Como foi a reação? 🥹❤️

A parte mais especial do nosso trabalho aqui na Oficina do Polo Norte é imaginar a carinha de felicidade das crianças vendo o Bom Velhinho falando direto com elas!

Se você tiver tirado uma foto, gravado o vídeo da reação ou quiser contar em poucas palavras como foi esse momento, vamos amar receber aqui! *(E só postamos qualquer coisa com a sua autorização expressa, claro).* 📸💬

Ah, e se tiver algum primo, sobrinho ou amigo com criança em casa que também adoraria viver essa magia, fique à vontade para compartilhar o nosso site com eles!

Muito obrigado por confiar na gente para fazer parte do Natal da sua família. Um feliz e abençoado Natal! 🎅🎁✨
```

---

## Checklist Rápido para Integração no n8n

1. **Webhook de Pedido Criado (`checkout_created`):** salvar registro no banco/planilha e agendar timers de recuperação (`5 min`, `30 min`, `24h`) caso `metodo_pagamento === 'pix'`.
2. **Webhook de Pagamento Aprovado (`payment_approved`):** cancelar timers de recuperação, disparar geração do vídeo + certificado (e PDF/áudio se `order_bump === true`) e enviar o **Script de Entrega** assim que as URLs estiverem prontas.
3. **Timer de Pós-Venda (`+24h` após entrega):** enviar o **Script de Pós-Venda** em horário diurno (ex: entre `09:00` e `20:00`).
