/**
 * Local HTML5 Canvas Creative Blueprint Renderer & Storyboard Scene Generator.
 * Supports 1:1 (1080x1080), 9:16 (1080x1920), 16:9 (1920x1080) with PNG export.
 */
(function (global) {
  const ASPECT_DIMS = {
    '1:1': { width: 1080, height: 1080, label: '1:1 Feed Quadrado' },
    '9:16': { width: 1080, height: 1920, label: '9:16 Stories / Reels / TikTok' },
    '16:9': { width: 1920, height: 1080, label: '16:9 YouTube / Widescreen' },
  };

  const THEMES = {
    slate: {
      name: 'Wireframe Slate (Padrão OS)',
      bgTop: '#2B333B',
      bgBottom: '#3A444E',
      card: '#46515D',
      accent: '#4F80B0',
      text: '#F2F5F8',
      muted: '#B5BFC9',
      ctaBg: '#FFFFFF',
      ctaText: '#2B333B',
    },
    steel: {
      name: 'Steel Blue Performance',
      bgTop: '#253240',
      bgBottom: '#364E68',
      card: '#425E7B',
      accent: '#8BB3D9',
      text: '#FFFFFF',
      muted: '#CFE0F0',
      ctaBg: '#FFFFFF',
      ctaText: '#253240',
    },
    editorial: {
      name: 'Grafite Minimalista',
      bgTop: '#1F2429',
      bgBottom: '#2F3740',
      card: '#3B444E',
      accent: '#4EA87A',
      text: '#F5F7FA',
      muted: '#A6B0BA',
      ctaBg: '#4EA87A',
      ctaText: '#FFFFFF',
    },
    light: {
      name: 'Clean Light Studio',
      bgTop: '#EDF1F5',
      bgBottom: '#DCE4EC',
      card: '#FFFFFF',
      accent: '#4F80B0',
      text: '#2B333B',
      muted: '#525D69',
      ctaBg: '#2B333B',
      ctaText: '#FFFFFF',
    },
  };

  function generateVideoScenes(durationSec, copyText, product) {
    const dur = Number(durationSec) || 30;
    const prodName = product ? product.name : 'Produto';
    const rawLines = String(copyText || '')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('['));

    const hookLine = rawLines[0] || `Pare tudo e veja como ${prodName} resolve seu maior gargalo.`;
    const midLine = rawLines[1] || `Mostre os 3 benefícios centrais com legenda dinâmica de alto contraste.`;
    const proofLine = rawLines[2] || `Apresente prova social, dados de eficiência e oferta clara.`;

    if (dur <= 15) {
      return [
        { time: '0s – 3s', label: 'Gancho Direto', script: hookLine, visual: 'Texto em caixa alta no terço superior + corte seco.' },
        { time: '3s – 11s', label: 'Solução & Oferta', script: midLine, visual: 'Card visual em Slate + destaque do preço/bônus.' },
        { time: '11s – 15s', label: 'CTA Final', script: 'Toque no botão e garanta sua condição.', visual: 'Botão pílula branco centralizado com seta animada.' },
      ];
    }

    if (dur >= 60) {
      return [
        { time: '0s – 3s', label: 'Gancho de Atenção', script: hookLine, visual: 'Enquadramento fechado com headline de 5 palavras.' },
        { time: '3s – 18s', label: 'Problema & Contexto', script: midLine, visual: 'Tela dividida mostrando o cenário antes vs depois.' },
        { time: '18s – 38s', label: 'Demonstração do Produto', script: `Apresentar funcionamento de ${prodName} passo a passo.`, visual: 'Sequência de 3 cards numerados (1, 2, 3).' },
        { time: '38s – 50s', label: 'Prova & Quebra de Objeção', script: proofLine, visual: 'Depoimento estruturado + selo de conformidade.' },
        { time: '50s – 60s', label: 'CTA & Fechamento', script: 'Clique no link oficial para acessar agora.', visual: 'Tela final limpa com URL e botão em destaque.' },
      ];
    }

    // Default 30s
    return [
      { time: '0s – 3s', label: 'Gancho Visual', script: hookLine, visual: 'Headline em destaque + movimento sutil de zoom.' },
      { time: '3s – 14s', label: 'Desenvolvimento', script: midLine, visual: 'Lista numerada dos benefícios principais.' },
      { time: '14s – 24s', label: 'Prova & Oferta', script: proofLine, visual: 'Destaque da oferta com contraste Steel Blue.' },
      { time: '24s – 30s', label: 'CTA Final', script: 'Acesse o link agora e finalize com segurança.', visual: 'Botão CTA branco em alto contraste.' },
    ];
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function renderCreativeToCanvas(canvas, config) {
    if (!canvas) return;
    const dims = ASPECT_DIMS[config.aspectRatio] || ASPECT_DIMS['1:1'];
    const theme = THEMES[config.theme] || THEMES.slate;

    canvas.width = dims.width;
    canvas.height = dims.height;
    const ctx = canvas.getContext('2d');
    const W = dims.width;
    const H = dims.height;

    // 1. Background gradient
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle architectural wireframe grid
    ctx.strokeStyle = config.theme === 'light' ? 'rgba(43,51,59,0.06)' : 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    const step = 72;
    for (let x = 0; x <= W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    const pad = Math.round(W * 0.08);

    // 3. Layout accent block (split / editorial / centered)
    if (config.layout === 'split') {
      ctx.fillStyle = theme.card;
      if (W >= H) {
        ctx.fillRect(W * 0.56, 0, W * 0.44, H);
      } else {
        ctx.fillRect(0, H * 0.62, W, H * 0.38);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.strokeRect(pad * 0.5, pad * 0.5, W - pad, H - pad);
    } else {
      ctx.fillStyle = theme.card;
      roundRect(ctx, pad * 0.65, pad * 0.65, W - pad * 1.3, H - pad * 1.3, 18);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 4. Top badge pill
    const badgeText = (config.badgeText || 'MARKETING STUDIO OS').toUpperCase();
    ctx.font = '700 24px Inter, sans-serif';
    const badgeW = Math.min(W - pad * 2, ctx.measureText(badgeText).width + 52);
    ctx.fillStyle = theme.accent;
    roundRect(ctx, pad, pad, badgeW, 50, 25);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, pad + 26, pad + 26);

    // Media type & ratio tag top-right
    const metaTag = `${config.mediaType || 'Criativo'} • ${config.aspectRatio || '1:1'}`;
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillStyle = theme.muted;
    const metaW = ctx.measureText(metaTag).width;
    ctx.fillText(metaTag, W - pad - metaW, pad + 26);

    // 5. Headline (Bold uppercase wireframe style)
    const isTall = H > W;
    const headFontSize = isTall ? 78 : W > H ? 68 : 64;
    ctx.font = `800 ${headFontSize}px Inter, sans-serif`;
    ctx.fillStyle = theme.text;
    ctx.textBaseline = 'top';
    const maxTextW = config.layout === 'split' && W > H ? W * 0.45 : W - pad * 2;
    const headLines = wrapLines(ctx, (config.headline || 'TÍTULO DO CRIATIVO.').toUpperCase(), maxTextW).slice(0, 4);
    let cursorY = pad + 110;
    const lineH = Math.round(headFontSize * 1.12);
    headLines.forEach((line) => {
      ctx.fillText(line, pad, cursorY);
      cursorY += lineH;
    });

    // Divider line
    cursorY += 20;
    ctx.fillStyle = theme.accent;
    ctx.fillRect(pad, cursorY, 120, 6);
    cursorY += 34;

    // 6. Subtext
    const subFontSize = isTall ? 36 : 30;
    ctx.font = `400 ${subFontSize}px Inter, sans-serif`;
    ctx.fillStyle = theme.muted;
    const subLines = wrapLines(ctx, config.subtext || '', maxTextW).slice(0, 5);
    subLines.forEach((line) => {
      ctx.fillText(line, pad, cursorY);
      cursorY += Math.round(subFontSize * 1.42);
    });

    // 7. Wireframe placeholder graphic box (if split/wide, draw subtle geometric frame on right/bottom)
    if (config.layout === 'split') {
      const boxW = W > H ? W * 0.30 : W - pad * 2;
      const boxH = W > H ? H * 0.48 : H * 0.16;
      const boxX = W > H ? W * 0.63 : pad;
      const boxY = W > H ? H * 0.26 : H * 0.67;
      ctx.strokeStyle = theme.muted;
      ctx.lineWidth = 3;
      roundRect(ctx, boxX, boxY, boxW, boxH, 12);
      ctx.stroke();

      // Wireframe mountain/sun icon inside
      ctx.beginPath();
      ctx.arc(boxX + boxW * 0.32, boxY + boxH * 0.38, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(boxX + boxW * 0.18, boxY + boxH * 0.72);
      ctx.lineTo(boxX + boxW * 0.42, boxY + boxH * 0.48);
      ctx.lineTo(boxX + boxW * 0.56, boxY + boxH * 0.62);
      ctx.lineTo(boxX + boxW * 0.72, boxY + boxH * 0.40);
      ctx.lineTo(boxX + boxW * 0.84, boxY + boxH * 0.72);
      ctx.stroke();
    }

    // 8. Bottom Offer Pill + CTA Pill Button
    const bottomY = H - pad - 140;
    if (config.offerPill) {
      ctx.font = '700 28px Inter, sans-serif';
      const offerText = config.offerPill;
      const offerW = Math.min(W - pad * 2, ctx.measureText(offerText).width + 48);
      ctx.fillStyle = config.theme === 'light' ? 'rgba(79,128,176,0.14)' : 'rgba(255,255,255,0.10)';
      roundRect(ctx, pad, bottomY - 76, offerW, 56, 10);
      ctx.fill();
      ctx.fillStyle = theme.text;
      ctx.textBaseline = 'middle';
      ctx.fillText(offerText, pad + 24, bottomY - 47);
    }

    const ctaLabel = config.ctaText || 'Saiba Mais';
    ctx.font = '700 30px Inter, sans-serif';
    const ctaW = Math.min(W - pad * 2, Math.max(280, ctx.measureText(ctaLabel).width + 96));
    ctx.fillStyle = theme.ctaBg;
    roundRect(ctx, pad, bottomY, ctaW, 82, 41);
    ctx.fill();
    ctx.fillStyle = theme.ctaText;
    ctx.textBaseline = 'middle';
    ctx.fillText(ctaLabel, pad + 48, bottomY + 42);

    // Carousel slide indicator if applicable
    if (config.mediaType === 'Carrossel' && config.slideCount > 1) {
      const dotY = H - pad * 0.6;
      for (let i = 0; i < config.slideCount; i++) {
        ctx.beginPath();
        ctx.arc(W - pad - (config.slideCount - 1 - i) * 26, dotY, i === config.activeSlide ? 8 : 5, 0, Math.PI * 2);
        ctx.fillStyle = i === config.activeSlide ? theme.accent : theme.muted;
        ctx.fill();
      }
    }
  }

  global.MSMediaCanvas = {
    ASPECT_DIMS,
    THEMES,
    generateVideoScenes,
    renderCreativeToCanvas,
  };
})(window);
