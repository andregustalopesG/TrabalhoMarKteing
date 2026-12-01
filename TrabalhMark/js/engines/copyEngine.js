/**
 * Local Combinatorial Copywriting Engine (Zero External AI).
 * Generates 3 structured variations (AIDA, PAS, BAB) + External Technical Prompt.
 */
(function (global) {
  const TRIGGER_SNIPPETS = {
    Escassez: 'As condições deste lote são limitadas às vagas disponíveis nesta semana.',
    Urgência: 'Condição válida apenas durante esta janela de campanha.',
    'Prova Social': 'Centenas de clientes e operações já validaram essa abordagem na prática.',
    Autoridade: 'Metodologia estruturada com base em métricas reais de mercado e conformidade.',
    Curiosidade: 'O detalhe que muda completamente os resultados está logo no primeiro passo.',
    Reciprocidade: 'Preparamos um material de apoio prático para você avaliar antes mesmo de decidir.',
  };

  const OBJECTIVE_HOOKS = {
    'Atração/Topo de Funil': 'Descubra como simplificar sua rotina sem complicações desnecessárias',
    Engajamento: 'Qual desses gargalos mais trava o seu resultado hoje?',
    'Conversão/Venda': 'Transforme interesse em resultado concreto com implementação imediata',
    Remarketing: 'Você chegou muito perto — veja o que faltava para concluir com segurança',
  };

  const OBJECTIVE_CTAS = {
    'Atração/Topo de Funil': 'Salve este conteúdo e acesse o guia completo',
    Engajamento: 'Comente sua dúvida abaixo ou envie uma mensagem',
    'Conversão/Venda': 'Garantir minha condição agora',
    Remarketing: 'Retomar minha seleção com condição ativa',
  };

  function formatForChannel(textType, parts) {
    if (textType === 'Roteiro de Story') {
      return (
        `[STORY 1 — GANCHO 0-3s]\n${parts.hook}\n\n` +
        `[STORY 2 — CONTEXTO]\n${parts.middle}\n\n` +
        `[STORY 3 — OFERTA & CTA]\n${parts.closing}\n👉 Sticker de Link: "${parts.cta}"`
      );
    }
    if (textType === 'Legenda Reels') {
      return (
        `${parts.hook}\n\n` +
        `${parts.middle}\n\n` +
        `📌 ${parts.closing}\n\n` +
        `💬 ${parts.cta}\n\n` +
        `#MarketingEstrategico #Crescimento #SolucaoPratica`
      );
    }
    if (textType === 'E-mail Marketing') {
      return (
        `Assunto: ${parts.headline}\n` +
        `Pré-cabeçalho: ${parts.hook}\n\n` +
        `Olá${parts.leadFirstName ? ` ${parts.leadFirstName}` : ''},\n\n` +
        `${parts.middle}\n\n` +
        `${parts.closing}\n\n` +
        `[BOTÃO]: ${parts.cta}`
      );
    }
    if (textType === 'Post para Feed') {
      return (
        `${parts.hook}\n\n` +
        `• ${parts.middle}\n\n` +
        `${parts.closing}\n\n` +
        `➡️ ${parts.cta}`
      );
    }
    // Anúncio Direto (Ads)
    return `${parts.hook}\n\n${parts.middle}\n\n${parts.closing}\n\nCTA: ${parts.cta}`;
  }

  function generateCopies({ product, lead, textType, objective, triggers, offerText }) {
    const prodName = product ? product.name : 'Produto Estratégico';
    const audience = (product && product.targetAudience) || 'público qualificado';
    const benefits = (product && product.benefits && product.benefits.length)
      ? product.benefits
      : ['Implementação rápida', 'Processos claros e mensuráveis', 'Suporte estruturado'];
    const objections = (product && product.objections && product.objections.length)
      ? product.objections
      : ['Falta de tempo para começar', 'Dúvida sobre retorno real'];

    const mainBenefit = benefits[0];
    const secondBenefit = benefits[1] || benefits[0];
    const mainObjection = objections[0];
    const offer = offerText || (product ? global.MSUtils.formatBRL(product.price) : 'Condição Especial');
    const selectedTriggers = Array.isArray(triggers) && triggers.length ? triggers : ['Autoridade'];
    const triggerLines = selectedTriggers.map((t) => TRIGGER_SNIPPETS[t] || '').filter(Boolean).join(' ');
    const leadFirstName = lead && lead.name ? lead.name.split(' ')[0] : '';
    const leadContext = lead
      ? `Lead vinculado: ${lead.name} (${lead.stage || 'Funil ativo'}) — foco em ${lead.cartAbandonments > 0 ? 'quebra de objeção de checkout' : 'avanço consultivo'}.`
      : '';

    const objHook = OBJECTIVE_HOOKS[objective] || OBJECTIVE_HOOKS['Conversão/Venda'];
    const baseCta = OBJECTIVE_CTAS[objective] || 'Acessar oferta agora';

    // Variation 1: AIDA
    const v1Parts = {
      headline: `${prodName}: ${mainBenefit} sem complicação.`,
      hook: `${objHook} — pensado especialmente para ${audience}.`,
      middle:
        `Com ${prodName}, você conquista ${mainBenefit.toLowerCase()} e ${secondBenefit.toLowerCase()}, mesmo que sua maior preocupação hoje seja "${mainObjection.toLowerCase()}".\n\n` +
        `${triggerLines}`,
      closing: `Condição ativa: ${offer}.`,
      cta: baseCta,
      leadFirstName,
    };

    // Variation 2: PAS
    const v2Parts = {
      headline: `Como superar "${mainObjection}" de forma estruturada.`,
      hook: `Ainda perdendo oportunidades por causa de "${mainObjection.toLowerCase()}"?`,
      middle:
        `Continuar no improviso gera retrabalho, perda de margem e desgaste da equipe. ` +
        `O ${prodName} resolve esse ponto com ${mainBenefit.toLowerCase()} e ${secondBenefit.toLowerCase()}.\n\n` +
        `${triggerLines}`,
      closing: `Aproveite agora: ${offer}.`,
      cta: `${baseCta} • ${prodName}`,
      leadFirstName,
    };

    // Variation 3: BAB
    const v3Parts = {
      headline: `Antes e Depois no fluxo: ${mainBenefit}.`,
      hook: `Imagine sair do cenário de "${mainObjection.toLowerCase()}" para uma operação previsível.`,
      middle:
        `Antes: decisões no escuro e processos manuais.\n` +
        `Depois: ${mainBenefit} com ${secondBenefit.toLowerCase()} em ritmo constante.\n` +
        `A ponte entre esses dois momentos é o ${prodName}. ${triggerLines}`,
      closing: `Oferta configurada: ${offer}.`,
      cta: baseCta,
      leadFirstName,
    };

    const variations = [
      {
        framework: 'AIDA (Atenção • Interesse • Desejo • Ação)',
        headline: v1Parts.headline,
        body: formatForChannel(textType, v1Parts),
        cta: v1Parts.cta,
      },
      {
        framework: 'PAS (Problema • Agitação • Solução)',
        headline: v2Parts.headline,
        body: formatForChannel(textType, v2Parts),
        cta: v2Parts.cta,
      },
      {
        framework: 'BAB (Antes • Depois • Ponte)',
        headline: v3Parts.headline,
        body: formatForChannel(textType, v3Parts),
        cta: v3Parts.cta,
      },
    ];

    const externalPrompt = [
      `Atue como Copywriter Sênior de Performance.`,
      `Produto: ${prodName} (${product ? product.id : 'N/A'}) — Oferta: ${offer}.`,
      `Público-alvo: ${audience}.`,
      `Formato: ${textType} | Objetivo: ${objective}.`,
      `Gatilhos mentais selecionados: ${selectedTriggers.join(', ')}.`,
      `Benefícios-chave: ${benefits.join('; ')}.`,
      `Principais objeções a contornar: ${objections.join('; ')}.`,
      leadContext,
      `Diretriz de Compliance: Respeitar LGPD, ECA Digital, evitar promessas absolutas ("garantido 100%", "milagre") ou tom persecutório.`,
    ]
      .filter(Boolean)
      .join('\n');

    return {
      variations,
      externalPrompt,
    };
  }

  global.MSCopyEngine = {
    generateCopies,
    TRIGGERS: Object.keys(TRIGGER_SNIPPETS),
    TEXT_TYPES: ['Post para Feed', 'Roteiro de Story', 'Legenda Reels', 'Anúncio Direto (Ads)', 'E-mail Marketing'],
    OBJECTIVES: ['Atração/Topo de Funil', 'Engajamento', 'Conversão/Venda', 'Remarketing'],
  };
})(window);
