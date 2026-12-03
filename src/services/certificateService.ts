export type OfficialDocumentType = 'certificate' | 'letter';

export interface CertificateData {
  childName: string;
  praise: string;
  parentName?: string;
  orderId?: string;
  childPhotoUrl?: string | null;
  packageId?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeData(data: CertificateData) {
  const childName = escapeHtml(data.childName.trim() || 'Pequena Estrela');
  const praise = escapeHtml(
    data.praise.trim() || 'brilhou com carinho, alegria e bom comportamento',
  );
  const parentName = escapeHtml(data.parentName?.trim() || 'Família Querida');
  const orderId = escapeHtml(data.orderId?.trim() || 'NOEL-2026-OURO');
  const photoUrl = data.childPhotoUrl?.trim() || null;

  return { childName, praise, parentName, orderId, photoUrl };
}

export function buildCertificateHtml(data: CertificateData): string {
  const { childName, praise, parentName, orderId, photoUrl } = normalizeData(data);

  const photoBlock = photoUrl
    ? `
      <div class="photo-frame">
        <img src="${photoUrl}" alt="Foto de ${childName}" />
        <span class="photo-caption">Foto Oficial do Livro Mágico</span>
      </div>
    `
    : `
      <div class="crest-badge" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="46" height="46" fill="none">
          <circle cx="32" cy="32" r="28" fill="#FFF8E7" stroke="#D97706" stroke-width="2.5"/>
          <path d="M32 10L36.9 22.8L50.5 23.8L40 32.7L43.3 46L32 38.7L20.7 46L24 32.7L13.5 23.8L27.1 22.8L32 10Z" fill="#D97706"/>
          <circle cx="32" cy="30" r="5" fill="#B91C1C"/>
        </svg>
      </div>
    `;

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Certificado Oficial de Bom Comportamento — ${childName}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,600;0,700;0,800;1,600&family=Great+Vibes&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 landscape;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #F4EFE6;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      color: #1E293B;
    }
    .sheet-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
    }
    .certificate-page {
      width: 297mm;
      height: 210mm;
      background: radial-gradient(circle at 50% 35%, #FFFDF9 0%, #FDF6E7 70%, #F7EAD2 100%);
      position: relative;
      padding: 13mm;
      box-shadow: 0 24px 60px rgba(30, 41, 59, 0.22);
      overflow: hidden;
    }
    .outer-border {
      width: 100%;
      height: 100%;
      border: 3px solid #B45309;
      padding: 4mm;
      position: relative;
      background: rgba(255, 253, 249, 0.55);
    }
    .inner-border {
      width: 100%;
      height: 100%;
      border: 1.5px dashed #D97706;
      padding: 9mm 14mm;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: center;
    }
    .corner {
      position: absolute;
      width: 34px;
      height: 34px;
      pointer-events: none;
    }
    .corner-tl { top: -2px; left: -2px; }
    .corner-tr { top: -2px; right: -2px; transform: scaleX(-1); }
    .corner-bl { bottom: -2px; left: -2px; transform: scaleY(-1); }
    .corner-br { bottom: -2px; right: -2px; transform: scale(-1); }

    .top-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .official-pill {
      display: inline-block;
      background: linear-gradient(90deg, #991B1B, #B91C1C, #991B1B);
      color: #FEF3C7;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      padding: 5px 18px;
      border-radius: 999px;
      border: 1px solid #F59E0B;
    }
    .title {
      font-family: 'Fraunces', Georgia, serif;
      font-size: 32px;
      font-weight: 800;
      color: #991B1B;
      margin: 2px 0 0;
      line-height: 1.1;
    }
    .subtitle {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #B45309;
      margin: 0;
    }
    .center-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin: 4px 0;
    }
    .crest-badge {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 2px;
    }
    .photo-frame {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .photo-frame img {
      width: 74px;
      height: 74px;
      object-fit: cover;
      border-radius: 50%;
      border: 3px solid #D97706;
      box-shadow: 0 6px 16px rgba(180, 83, 9, 0.25);
    }
    .photo-caption {
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #B45309;
    }
    .certify-intro {
      font-size: 13px;
      color: #475569;
      margin: 0;
    }
    .child-name {
      font-family: 'Fraunces', Georgia, serif;
      font-size: 40px;
      font-weight: 800;
      color: #1E293B;
      margin: 0;
      padding: 2px 26px 4px;
      border-bottom: 2px solid #F59E0B;
      display: inline-block;
      line-height: 1.15;
    }
    .praise-box {
      max-width: 195mm;
      background: rgba(255, 255, 255, 0.85);
      border: 1px solid rgba(217, 119, 6, 0.35);
      border-radius: 14px;
      padding: 10px 22px;
      font-size: 14px;
      line-height: 1.55;
      color: #334155;
    }
    .praise-highlight {
      color: #15803D;
      font-weight: 800;
    }
    .footer-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      padding-top: 6px;
    }
    .signature-block {
      width: 58mm;
      text-align: center;
    }
    .signature-script {
      font-family: 'Great Vibes', cursive;
      font-size: 30px;
      color: #991B1B;
      line-height: 1;
      margin-bottom: 4px;
    }
    .signature-line {
      border-top: 1px solid #94A3B8;
      padding-top: 4px;
      font-size: 10px;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .wax-seal-block {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .wax-seal {
      width: 66px;
      height: 66px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, #DC2626 0%, #991B1B 68%, #7F1D1D 100%);
      border: 3px double #FCD34D;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #FEF3C7;
      box-shadow: 0 6px 14px rgba(127, 29, 29, 0.35);
    }
    .wax-seal strong {
      font-family: 'Fraunces', serif;
      font-size: 18px;
      line-height: 1;
    }
    .wax-seal span {
      font-size: 7px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-top: 2px;
    }
    .registry-code {
      font-size: 9px;
      font-weight: 700;
      color: #64748B;
      letter-spacing: 0.08em;
    }
    @media print {
      html, body {
        background: #FFFFFF;
      }
      .sheet-wrapper {
        padding: 0;
        min-height: auto;
      }
      .certificate-page {
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="sheet-wrapper">
    <div class="certificate-page">
      <div class="outer-border">
        <div class="inner-border">
          <!-- Ornamentos dourados nos 4 cantos -->
          <svg class="corner corner-tl" viewBox="0 0 36 36" fill="none"><path d="M2 34V6C2 3.8 3.8 2 6 2H34" stroke="#B45309" stroke-width="3"/><circle cx="10" cy="10" r="3" fill="#D97706"/></svg>
          <svg class="corner corner-tr" viewBox="0 0 36 36" fill="none"><path d="M2 34V6C2 3.8 3.8 2 6 2H34" stroke="#B45309" stroke-width="3"/><circle cx="10" cy="10" r="3" fill="#D97706"/></svg>
          <svg class="corner corner-bl" viewBox="0 0 36 36" fill="none"><path d="M2 34V6C2 3.8 3.8 2 6 2H34" stroke="#B45309" stroke-width="3"/><circle cx="10" cy="10" r="3" fill="#D97706"/></svg>
          <svg class="corner corner-br" viewBox="0 0 36 36" fill="none"><path d="M2 34V6C2 3.8 3.8 2 6 2H34" stroke="#B45309" stroke-width="3"/><circle cx="10" cy="10" r="3" fill="#D97706"/></svg>

          <div class="top-header">
            <span class="official-pill">Oficina Oficial do Polo Norte • Lista de Ouro 2026</span>
            <h1 class="title">Certificado de Bom Comportamento</h1>
            <p class="subtitle">Registro Especial do Livro Mágico do Papai Noel</p>
          </div>

          <div class="center-content">
            ${photoBlock}
            <p class="certify-intro">Este documento real certifica com muita alegria que</p>
            <h2 class="child-name">${childName}</h2>
            <div class="praise-box">
              Conquistou seu lugar de honra na <strong>Lista de Ouro de Natal 2026</strong>,
              reconhecido diretamente pelo Papai Noel e seus duendes porque
              <span class="praise-highlight">${praise}</span>,
              enchendo de orgulho o coração de <strong>${parentName}</strong>.
            </div>
          </div>

          <div class="footer-row">
            <div class="signature-block">
              <div class="signature-script">Papai Noel</div>
              <div class="signature-line">Papai Noel • Polo Norte</div>
            </div>

            <div class="wax-seal-block">
              <div class="wax-seal">
                <strong>S.C.</strong>
                <span>Aprovado 2026</span>
              </div>
              <span class="registry-code">REGISTRO: ${orderId}</span>
            </div>

            <div class="signature-block">
              <div class="signature-script">Bernard</div>
              <div class="signature-line">Bernard • Duende-Chefe</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function buildNorthPoleLetterHtml(data: CertificateData): string {
  const { childName, praise, parentName, orderId } = normalizeData(data);

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Carta Oficial do Polo Norte — ${childName}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,600;0,700;0,800;1,600&family=Great+Vibes&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #F4EFE6;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      color: #1E293B;
    }
    .sheet-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
    }
    .letter-page {
      width: 210mm;
      min-height: 297mm;
      background: linear-gradient(180deg, #FFFDF9 0%, #FDF7EA 100%);
      padding: 12mm;
      box-shadow: 0 24px 60px rgba(30, 41, 59, 0.22);
      position: relative;
    }
    .airmail-border {
      width: 100%;
      min-height: 273mm;
      padding: 3.5mm;
      background: repeating-linear-gradient(
        135deg,
        #B91C1C 0px,
        #B91C1C 14px,
        #FFFDF9 14px,
        #FFFDF9 22px,
        #15803D 22px,
        #15803D 36px,
        #FFFDF9 36px,
        #FFFDF9 44px
      );
      border-radius: 10px;
    }
    .letter-paper {
      background: #FFFDF9;
      min-height: 266mm;
      border-radius: 6px;
      padding: 14mm 16mm;
      border: 1px solid #E2D5BE;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .letter-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #F3E5CC;
      padding-bottom: 14px;
      gap: 12px;
    }
    .brand-title {
      font-family: 'Fraunces', serif;
      font-size: 22px;
      font-weight: 800;
      color: #991B1B;
      margin: 0;
    }
    .brand-sub {
      font-size: 11px;
      font-weight: 700;
      color: #B45309;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin: 4px 0 0;
    }
    .postmark {
      border: 2px dashed #B91C1C;
      border-radius: 12px;
      padding: 8px 12px;
      text-align: center;
      transform: rotate(-3deg);
      background: #FFF8EE;
    }
    .postmark strong {
      display: block;
      font-size: 10px;
      font-weight: 800;
      color: #B91C1C;
      text-transform: uppercase;
      letter-spacing: 0.12em;
    }
    .postmark span {
      font-size: 9px;
      font-weight: 600;
      color: #64748B;
    }
    .letter-body {
      margin: 18px 0;
      font-size: 14.5px;
      line-height: 1.75;
      color: #334155;
    }
    .date-line {
      text-align: right;
      font-size: 12px;
      font-weight: 600;
      color: #64748B;
      margin-bottom: 16px;
    }
    .salutation {
      font-family: 'Fraunces', serif;
      font-size: 25px;
      font-weight: 800;
      color: #B91C1C;
      margin: 0 0 14px;
    }
    .highlight-card {
      margin: 18px 0;
      padding: 14px 18px;
      border-left: 4px solid #D97706;
      background: #FFF8EC;
      border-radius: 0 12px 12px 0;
      font-weight: 600;
      color: #1E293B;
    }
    .highlight-card strong {
      color: #15803D;
    }
    .ps-box {
      margin-top: 18px;
      padding: 12px 16px;
      border-radius: 12px;
      background: #F0FDF4;
      border: 1px solid #BBF7D0;
      font-size: 13px;
      color: #166534;
    }
    .letter-footer {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      border-top: 2px solid #F3E5CC;
      padding-top: 14px;
    }
    .signature-area p {
      margin: 0;
      font-size: 13px;
      color: #475569;
    }
    .santa-sign {
      font-family: 'Great Vibes', cursive;
      font-size: 42px;
      color: #991B1B;
      margin: 4px 0 0;
      line-height: 1;
    }
    .order-ref {
      text-align: right;
      font-size: 10px;
      font-weight: 700;
      color: #94A3B8;
      letter-spacing: 0.08em;
    }
    @media print {
      html, body {
        background: #FFFFFF;
      }
      .sheet-wrapper {
        padding: 0;
        min-height: auto;
      }
      .letter-page {
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="sheet-wrapper">
    <div class="letter-page">
      <div class="airmail-border">
        <div class="letter-paper">
          <div>
            <div class="letter-top">
              <div>
                <h1 class="brand-title">Correio Expresso do Polo Norte</h1>
                <p class="brand-sub">Carta Oficial da Oficina do Papai Noel • Natal 2026</p>
              </div>
              <div class="postmark">
                <strong>Polo Norte • Via Aérea</strong>
                <span>Trenó Expresso • Dez 2026</span>
              </div>
            </div>

            <div class="letter-body">
              <p class="date-line">Oficina do Polo Norte, Dezembro de 2026</p>
              <h2 class="salutation">Ho, ho, ho! Querido(a) ${childName},</h2>

              <p>
                Aqui está nevando muito lá fora enquanto eu, a Mamãe Noel e todos os duendes
                terminamos os últimos preparativos mágicos na oficina. Mas hoje fiz uma pausa
                especial na frente da lareira para escrever esta carta diretamente para você!
              </p>

              <p>
                Abri o meu grande <strong>Livro Mágico de Ouro</strong> e os olhos das renas até
                brilharam quando vimos o seu nome registrado lá. Fiquei sabendo com muito orgulho
                por <strong>${parentName}</strong> de tudo o que você conquistou neste ano:
              </p>

              <div class="highlight-card">
                “O Papai Noel ficou emocionado ao saber que você <strong>${praise}</strong>!”
              </div>

              <p>
                É por atitudes especiais assim que o espírito do Natal fica ainda mais forte e
                iluminado. Continue sendo essa criança incrível, carinhosa e cheia de luz.
                O Rudolph e toda a equipe de renas já estão conferindo a rota da sua casa para
                a grande noite!
              </p>

              <div class="ps-box">
                <strong>P.S. Secreto do Noel:</strong> Não se esqueça de dormir cedo na véspera
                de Natal e, se puder, deixe um copinho de água ou leite para as renas — elas
                adoram! 🦌✨
              </div>
            </div>
          </div>

          <div class="letter-footer">
            <div class="signature-area">
              <p>Com todo o meu carinho e pó mágico de Natal,</p>
              <div class="santa-sign">Papai Noel</div>
            </div>
            <div class="order-ref">
              <div>CARTA OFICIAL AUTENTICADA</div>
              <div>PROTOCOLO: ${orderId}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function buildDocumentHtml(
  docType: OfficialDocumentType,
  data: CertificateData,
): string {
  return docType === 'certificate'
    ? buildCertificateHtml(data)
    : buildNorthPoleLetterHtml(data);
}

export function printOrSaveAsPdf(
  docType: OfficialDocumentType,
  data: CertificateData,
): void {
  const html = buildDocumentHtml(docType, data);

  const popup = window.open('', '_blank', 'width=1120,height=790');
  if (popup) {
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    popup.focus();

    const triggerPrint = () => {
      try {
        popup.print();
      } catch {
        // Ignora erro caso o usuário feche antes
      }
    };

    if (popup.document.fonts && popup.document.fonts.ready) {
      popup.document.fonts.ready.then(() => {
        setTimeout(triggerPrint, 350);
      });
    } else {
      setTimeout(triggerPrint, 700);
    }
    return;
  }

  // Fallback via iframe oculto caso pop-ups estejam bloqueados
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 2000);
    }
  }, 600);
}

export function downloadDocumentHtml(
  docType: OfficialDocumentType,
  data: CertificateData,
): void {
  const html = buildDocumentHtml(docType, data);
  const slug = (data.childName.trim() || 'crianca')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const filename =
    docType === 'certificate'
      ? `certificado-papai-noel-${slug || 'crianca'}.html`
      : `carta-polo-norte-${slug || 'crianca'}.html`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
