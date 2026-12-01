/**
 * Local Heuristic Predictive Engine for CRM (Zero External AI).
 * Computes Lead Score (0-100), Conversion Probability (%), Tier, and Next Best Action.
 */
(function (global) {
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function analyzeLead(lead) {
    const clicks = Math.max(0, Number(lead.clicks) || 0);
    const timeOnPage = Math.max(0, Number(lead.timeOnPage) || 0);
    const cartAbandonments = Math.max(0, Number(lead.cartAbandonments) || 0);
    const emailOpenRate = clamp(Number(lead.emailOpenRate) || 0, 0, 100);
    const purchaseCount = Math.max(0, Number(lead.purchaseCount) || 0);

    // Weighted behavioral scoring (sum max = 100)
    const clickScore = Math.min(25, clicks * 1.15);
    const timeScore = Math.min(25, (timeOnPage / 300) * 25);
    const emailScore = (emailOpenRate / 100) * 20;
    const purchaseScore = Math.min(20, purchaseCount * 10);
    // Cart abandonment signals strong intent (+10 for 1st, slight friction penalty if >2)
    const intentBonus = cartAbandonments === 1 ? 10 : cartAbandonments === 2 ? 8 : cartAbandonments > 2 ? 5 : 4;

    const rawScore = Math.round(clickScore + timeScore + emailScore + purchaseScore + intentBonus);
    const score = clamp(rawScore, 4, 99);

    // Sigmoid-like conversion probability estimation
    const conversionProb = clamp(Math.round(score * 0.88 + (cartAbandonments > 0 ? 5 : 0)), 5, 96);

    let tier = 'Frio';
    let tierColor = 'muted';
    if (score >= 80) {
      tier = 'VIP / Decisão';
      tierColor = 'ok';
    } else if (score >= 60) {
      tier = 'Quente';
      tierColor = 'blue';
    } else if (score >= 38) {
      tier = 'Morno';
      tierColor = 'warn';
    } else {
      tier = 'Frio';
      tierColor = 'err';
    }

    let nextBestAction = {
      title: 'Nutrir com Conteúdo Educativo',
      rationale: 'Baixa profundidade de leitura e poucos cliques recentes. Envie estudo de caso ou guia rápido.',
      recommendedObjective: 'Atração/Topo de Funil',
      recommendedFormat: 'E-mail Marketing',
    };

    if (cartAbandonments >= 1 && purchaseCount === 0) {
      nextBestAction = {
        title: 'Enviar Oferta de Recuperação com Bônus/Frete',
        rationale: `Lead demonstrou alta intenção (${cartAbandonments} abandono(s) de carrinho), mas travou no checkout.`,
        recommendedObjective: 'Remarketing',
        recommendedFormat: 'Roteiro de Story',
      };
    } else if (purchaseCount >= 2 && score >= 75) {
      nextBestAction = {
        title: 'Convidar para Programa VIP / Upsell Exclusivo',
        rationale: `Cliente recorrente (${purchaseCount} compras) com taxa de abertura de ${emailOpenRate}%.`,
        recommendedObjective: 'Conversão/Venda',
        recommendedFormat: 'E-mail Marketing',
      };
    } else if (score >= 70) {
      nextBestAction = {
        title: 'Acionar Oferta Direta + Prova Social',
        rationale: `Engajamento elevado (${clicks} cliques e ${timeOnPage}s na página). Momento ideal para fechamento.`,
        recommendedObjective: 'Conversão/Venda',
        recommendedFormat: 'Anúncio Direto (Ads)',
      };
    } else if (emailOpenRate >= 50 && clicks < 10) {
      nextBestAction = {
        title: 'Enviar Convite Interativo para Diagnóstico',
        rationale: 'Lê os e-mails com frequência, mas ainda não avança no funil de cliques.',
        recommendedObjective: 'Engajamento',
        recommendedFormat: 'Post para Feed',
      };
    }

    return {
      score,
      conversionProb,
      tier,
      tierColor,
      nextBestAction,
      factors: [
        { label: 'Engajamento de Cliques', value: Math.round(clickScore), max: 25 },
        { label: 'Tempo de Permanência', value: Math.round(timeScore), max: 25 },
        { label: 'Abertura de E-mails', value: Math.round(emailScore), max: 20 },
        { label: 'Histórico de Compras', value: Math.round(purchaseScore), max: 20 },
        { label: 'Sinal de Intenção (Checkout)', value: Math.round(intentBonus), max: 10 },
      ],
    };
  }

  global.MSCrmEngine = {
    analyzeLead,
  };
})(window);
