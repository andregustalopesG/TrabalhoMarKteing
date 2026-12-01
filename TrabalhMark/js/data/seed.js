/**
 * Pre-populated offline-first dataset for Marketing Studio OS.
 * All modules share consistent IDs (PRD-, LD-, CPY-, MED-, CMP-, CRD-, AUD-).
 */
(function (global) {
  function buildSeedData() {
    const { encryptLocal } = global.MSCrypto;

    const products = [
      {
        id: 'PRD-1001',
        name: 'Método Escala Previsível 360',
        category: 'Infoproduto / Mentoria',
        price: 1497.0,
        targetAudience: 'Donos de PMEs e gestores comerciais B2B que buscam previsibilidade de vendas',
        description:
          'Programa prático de 8 semanas com playbooks de aquisição, funil CRM e scripts de conversão sem depender de anúncios caros.',
        benefits: [
          'Implementação completa de funil em 14 dias',
          'Templates prontos de prospecção e follow-up',
          'Acompanhamento quinzenal de métricas e CAC',
        ],
        objections: [
          'Falta de tempo para aplicar o método',
          'Receio de precisar investir alto em mídia paga',
          'Já testou agências antes sem retorno claro',
        ],
        createdAt: '2026-11-18T10:30:00.000Z',
      },
      {
        id: 'PRD-1002',
        name: 'SaaS PulseFlow Analytics',
        category: 'Software B2B (Assinatura)',
        price: 297.0,
        targetAudience: 'Equipes de growth, e-commerces e operações digitais com +5.000 visitas/mês',
        description:
          'Painel unificado de atribuição de funil, mapa de cliques e recuperação inteligente de carrinho abandonado com alertas em tempo real.',
        benefits: [
          'Instalação com 1 linha de código em 5 minutos',
          'Alertas automáticos de queda de conversão',
          'Relatórios de ROI por canal sem planilhas manuais',
        ],
        objections: [
          'Complexidade técnica de integração',
          'Dúvida sobre conformidade com a LGPD',
          'Comparação com ferramentas gratuitas básicas',
        ],
        createdAt: '2026-11-20T14:15:00.000Z',
      },
      {
        id: 'PRD-1003',
        name: 'Kit Skincare Dermapure Glow',
        category: 'E-commerce / Cosméticos',
        price: 249.9,
        targetAudience: 'Mulheres e homens de 25 a 45 anos buscando rotina facial minimalista e dermatologicamente testada',
        description:
          'Combo diário com Sérum Vitamina C estabilizada + Hidratante Barreira + Protetor Toque Seco, com ativos de alta absorção.',
        benefits: [
          'Fórmula vegana e testada dermatologicamente',
          'Textura leve ideal para clima tropical',
          'Rendimento médio de 60 dias por kit',
        ],
        objections: [
          'Sensibilidade em peles mistas ou oleosas',
          'Prazo de entrega e custo de frete',
          'Dúvida sobre ordem correta de aplicação',
        ],
        createdAt: '2026-11-24T09:00:00.000Z',
      },
    ];

    const campaigns = [
      {
        id: 'CMP-5001',
        name: 'Captação B2B — Escala Previsível Q4',
        productId: 'PRD-1001',
        copyId: 'CPY-3001',
        mediaId: 'MED-4001',
        type: 'Tráfego Pago',
        channel: 'Meta Ads & Instagram',
        status: 'Ativa',
        budgetDaily: 250,
        durationDays: 30,
        weeklyFrequency: 3,
        audience: 'Gestores e Fundadores B2B (28-52 anos, Brasil)',
        adSetName: 'Conjunto 01 — Lookalike Compradores + Interesse CRM',
        credentialId: 'CRD-6001',
        createdAt: '2026-11-25T11:00:00.000Z',
      },
      {
        id: 'CMP-5002',
        name: 'Remarketing Carrinho — Dermapure Glow',
        productId: 'PRD-1003',
        copyId: 'CPY-3002',
        mediaId: 'MED-4002',
        type: 'Tráfego Pago',
        channel: 'Meta Ads (Stories/Reels)',
        status: 'Em Auditoria',
        budgetDaily: 120,
        durationDays: 15,
        weeklyFrequency: 7,
        audience: 'Visitantes Checkout 7d + Engajamento IG 30d',
        adSetName: 'Conjunto RMK — Abandono de Carrinho 7 dias',
        credentialId: 'CRD-6003',
        createdAt: '2026-11-28T16:40:00.000Z',
      },
      {
        id: 'CMP-5003',
        name: 'Lançamento Orgânico — PulseFlow Demo',
        productId: 'PRD-1002',
        copyId: '',
        mediaId: '',
        type: 'Orgânico',
        channel: 'Instagram & LinkedIn',
        status: 'Rascunho',
        budgetDaily: 0,
        durationDays: 21,
        weeklyFrequency: 3,
        audience: 'Base orgânica de Growth & E-commerce',
        adSetName: 'Série Editorial Orgânica — 3 posts/semana',
        credentialId: 'CRD-6002',
        createdAt: '2026-11-29T18:20:00.000Z',
      },
    ];

    const leads = [
      {
        id: 'LD-2001',
        name: 'Marina Albuquerque',
        email: 'marina@albuquerquedigital.com.br',
        company: 'Albuquerque Digital',
        productId: 'PRD-1001',
        campaignId: 'CMP-5001',
        stage: 'Oportunidade',
        clicks: 24,
        timeOnPage: 290,
        cartAbandonments: 1,
        emailOpenRate: 82,
        purchaseCount: 1,
        notes: 'Visitou a página de checkout ontem e abriu 4 dos últimos 5 e-mails.',
        updatedAt: '2026-11-30T14:20:00.000Z',
      },
      {
        id: 'LD-2002',
        name: 'Rafael Mendes',
        email: 'rafael.mendes@nexustech.io',
        company: 'Nexus Tech',
        productId: 'PRD-1002',
        campaignId: 'CMP-5003',
        stage: 'Qualificado',
        clicks: 16,
        timeOnPage: 215,
        cartAbandonments: 0,
        emailOpenRate: 64,
        purchaseCount: 0,
        notes: 'Solicitou comparativo técnico e documentação de conformidade LGPD.',
        updatedAt: '2026-11-29T17:10:00.000Z',
      },
      {
        id: 'LD-2003',
        name: 'Camila Ferreira',
        email: 'camila.f@gmail.com',
        company: 'Consumidor Final',
        productId: 'PRD-1003',
        campaignId: 'CMP-5002',
        stage: 'Carrinho Abandonado',
        clicks: 19,
        timeOnPage: 165,
        cartAbandonments: 2,
        emailOpenRate: 48,
        purchaseCount: 0,
        notes: 'Abandonou o kit no cálculo de frete duas vezes nesta semana.',
        updatedAt: '2026-11-30T10:05:00.000Z',
      },
      {
        id: 'LD-2004',
        name: 'Eduardo Vasconcelos',
        email: 'eduardo@grupovasconcelos.com',
        company: 'Grupo Vasconcelos',
        productId: 'PRD-1001',
        campaignId: 'CMP-5001',
        stage: 'Cliente Recorrente',
        clicks: 38,
        timeOnPage: 410,
        cartAbandonments: 0,
        emailOpenRate: 91,
        purchaseCount: 3,
        notes: 'Cliente ativo há 6 meses, alto engajamento nos webinars.',
        updatedAt: '2026-11-30T08:45:00.000Z',
      },
      {
        id: 'LD-2005',
        name: 'Lucas Teixeira',
        email: 'lucas@teixeiraclinica.com.br',
        company: 'Clínica Teixeira',
        productId: 'PRD-1002',
        campaignId: 'CMP-5003',
        stage: 'Topo de Funil',
        clicks: 4,
        timeOnPage: 55,
        cartAbandonments: 0,
        emailOpenRate: 22,
        purchaseCount: 0,
        notes: 'Baixou material introdutório há 5 dias.',
        updatedAt: '2026-11-27T13:15:00.000Z',
      },
    ];

    const copies = [
      {
        id: 'CPY-3001',
        productId: 'PRD-1001',
        leadId: 'LD-2001',
        textType: 'Anúncio Direto (Ads)',
        objective: 'Conversão/Venda',
        triggers: ['Autoridade', 'Prova Social', 'Escassez'],
        offerText: 'R$ 1.497,00 à vista ou 12x + Bônus Auditoria de Funil',
        variations: [
          {
            framework: 'AIDA (Atenção • Interesse • Desejo • Ação)',
            headline: 'Pare de depender de indicações aleatórias para bater sua meta comercial.',
            body:
              'Atenção, gestor: se o seu time comercial oscila todo mês, o problema raramente é esforço — é falta de arquitetura de funil.\n\nCom o Método Escala Previsível 360, você implementa em 14 dias um sistema completo de aquisição com scripts validados e CRM integrado, sem inflar sua verba de mídia.\n\nMais de 180 operações B2B já estruturaram metas previsíveis com este modelo. Vagas desta turma com bônus de Auditoria de Funil encerram nesta sexta.\n\nCondição especial: R$ 1.497,00 à vista ou 12x + Bônus Auditoria de Funil.',
            cta: 'Quero estruturar meu funil agora',
          },
          {
            framework: 'PAS (Problema • Agitação • Solução)',
            headline: 'Leads desqualificados estão drenando o tempo da sua equipe?',
            body:
              'Investir em tráfego sem qualificação transforma vendedores experientes em tiradores de dúvida sem retorno.\n\nCada semana sem um processo claro de nutrição e triagem custa oportunidades reais que fecham com o concorrente mais organizado.\n\nO Método Escala Previsível 360 entrega playbooks práticos de 8 semanas, templates de follow-up e acompanhamento quinzenal de CAC para transformar cliques em receita previsível.',
            cta: 'Conhecer o cronograma completo',
          },
          {
            framework: 'BAB (Antes • Depois • Ponte)',
            headline: 'De planilhas soltas a um funil B2B previsível em 14 dias.',
            body:
              'Antes: dependência de indicações, follow-ups esquecidos e dificuldade para justificar o ROI das campanhas.\n\nDepois: painel claro de conversão, equipe seguindo scripts testados e crescimento mensal sustentável.\n\nA ponte é o Método Escala Previsível 360. Garanta sua vaga com R$ 1.497,00 à vista ou 12x + Bônus Auditoria de Funil.',
            cta: 'Garantir acesso com bônus',
          },
        ],
        externalPrompt:
          'Atue como Copywriter Sênior B2B. Produto: Método Escala Previsível 360 (R$ 1.497,00). Público: Donos de PMEs e gestores comerciais B2B. Formato: Anúncio Direto (Ads). Objetivo: Conversão/Venda. Gatilhos: Autoridade, Prova Social, Escassez. Evite promessas financeiras absolutas e mantenha tom consultivo.',
        createdAt: '2026-11-25T10:45:00.000Z',
      },
      {
        id: 'CPY-3002',
        productId: 'PRD-1003',
        leadId: 'LD-2003',
        textType: 'Roteiro de Story',
        objective: 'Remarketing',
        triggers: ['Urgência', 'Prova Social'],
        offerText: 'R$ 249,90 com Frete Grátis hoje (últimas unidades do lote)',
        variations: [
          {
            framework: 'AIDA (Atenção • Interesse • Desejo • Ação)',
            headline: 'Resultado milagroso garantido 100% em 3 dias — antes e depois chocante!',
            body:
              'Você deixou o Kit Skincare Dermapure Glow no carrinho! Aproveite agora porque este é o último aviso de hoje antes que o lote acabe.\n\nMilhares de pessoas testaram e garantimos cura definitiva das manchas com resultado imediato 100% garantido em 48h. Compre já antes que você perca!',
            cta: 'Finalizar compra agora',
          },
          {
            framework: 'PAS (Problema • Agitação • Solução)',
            headline: 'Ainda em dúvida sobre qual ordem aplicar seu skincare?',
            body:
              'Rotinas com 8 passos complicados acabam ficando na gaveta.\n\nO Kit Skincare Dermapure Glow simplifica sua manhã em 3 minutos com fórmula vegana, toque seco e rendimento de 60 dias.\n\nOferta ativa: R$ 249,90 com Frete Grátis hoje.',
            cta: 'Concluir pedido com frete grátis',
          },
          {
            framework: 'BAB (Antes • Depois • Ponte)',
            headline: '3 passos simples para uma rotina facial consistente.',
            body:
              'Antes: vários frascos parados e sensação oleosa ao longo do dia.\n\nDepois: rotina prática de 60 dias com textura leve feita para o clima brasileiro.\n\nVolte ao seu carrinho e finalize com Frete Grátis.',
            cta: 'Retomar meu carrinho',
          },
        ],
        externalPrompt:
          'Atue como Especialista em Criativos de E-commerce. Produto: Kit Skincare Dermapure Glow. Formato: Roteiro de Story. Objetivo: Remarketing.',
        createdAt: '2026-11-28T16:20:00.000Z',
      },
    ];

    const mediaBlueprints = [
      {
        id: 'MED-4001',
        title: 'Card Estático Feed — Escala Previsível',
        copyId: 'CPY-3001',
        productId: 'PRD-1001',
        mediaType: 'Imagem Estática',
        aspectRatio: '1:1',
        durationSec: 15,
        theme: 'steel',
        layout: 'split',
        badgeText: 'MÉTODO B2B • PRD-1001',
        headline: 'FUNIL PREVISÍVEL EM 14 DIAS.',
        subtext: 'Playbooks práticos de aquisição, CRM integrado e scripts de conversão sem inflar sua verba.',
        offerPill: '12x ou R$ 1.497,00 + Bônus',
        ctaText: 'Quero estruturar meu funil',
        slides: [
          { headline: 'FUNIL PREVISÍVEL EM 14 DIAS.', body: 'Playbooks práticos sem inflar mídia.' },
          { headline: 'CRM + SCRIPTS VALIDADOS.', body: 'Da primeira visita ao fechamento.' },
          { headline: 'GARANTA SEU BÔNUS.', body: 'Auditoria de Funil inclusa.' },
        ],
        scenes: [],
        createdAt: '2026-11-25T10:55:00.000Z',
      },
      {
        id: 'MED-4002',
        title: 'Reels Vertical 30s — Dermapure Glow',
        copyId: 'CPY-3002',
        productId: 'PRD-1003',
        mediaType: 'Vídeo Curto',
        aspectRatio: '9:16',
        durationSec: 30,
        theme: 'slate',
        layout: 'editorial',
        badgeText: 'SKINCARE • ROTINA 3 PASSOS',
        headline: 'SUA ROTINA FACIAL EM 3 MINUTOS.',
        subtext: 'Fórmula vegana, toque seco e rendimento de 60 dias para o clima brasileiro.',
        offerPill: 'R$ 249,90 • Frete Grátis',
        ctaText: 'Retomar carrinho',
        slides: [
          { headline: 'ROTINA EM 3 MINUTOS.', body: 'Vitamina C + Barreira + Protetor.' },
        ],
        scenes: [
          { time: '0s – 3s', label: 'Gancho Visual', script: 'Close na textura toque seco sendo aplicada sem brilho excessivo.', visual: 'Enquadramento vertical 9:16 com texto grande no terço superior.' },
          { time: '3s – 14s', label: 'Desenvolvimento', script: 'Apresentar os 3 frascos numerados: limpar, hidratar e proteger em 3 minutos.', visual: 'Cortes rápidos de 2s sincronizados com legenda dinâmica.' },
          { time: '14s – 24s', label: 'Prova & Benefício', script: 'Destacar fórmula vegana, testada dermatologicamente e rendimento de 60 dias.', visual: 'Card translúcido com selos de conformidade.' },
          { time: '24s – 30s', label: 'CTA Final', script: 'Volte ao carrinho e aproveite frete grátis hoje.', visual: 'Botão branco em alto contraste com seta para link.' },
        ],
        createdAt: '2026-11-28T16:35:00.000Z',
      },
    ];

    const credentials = [
      {
        id: 'CRD-6001',
        platform: 'Meta Ads (Business Manager)',
        accountId: 'act_492018472910',
        pixelId: 'px_998120341',
        url: 'https://business.facebook.com/adsmanager',
        loginEmail: 'midia@agenciaautonoma.com.br',
        encryptedSecret: encryptLocal('BM-TOKEN-LIVE-8841-PROD'),
        notes: 'Conta principal B2B com pagamento via cartão corporativo verificado.',
        createdAt: '2026-11-15T09:00:00.000Z',
      },
      {
        id: 'CRD-6002',
        platform: 'Instagram & LinkedIn Pages',
        accountId: '@marketingstudio.os',
        pixelId: 'li_tag_551209',
        url: 'https://www.instagram.com/',
        loginEmail: 'social@agenciaautonoma.com.br',
        encryptedSecret: encryptLocal('IG-2FA-BACKUP-9102-STUDIO'),
        notes: 'Autenticação 2FA ativa no dispositivo da diretoria.',
        createdAt: '2026-11-16T11:20:00.000Z',
      },
      {
        id: 'CRD-6003',
        platform: 'Google Ads & GA4',
        accountId: '741-920-3318',
        pixelId: 'G-STUDIO9921',
        url: 'https://ads.google.com/',
        loginEmail: 'performance@agenciaautonoma.com.br',
        encryptedSecret: encryptLocal('GADS-MCC-4410-ECOM'),
        notes: 'Tag de conversão de checkout vinculada ao GA4.',
        createdAt: '2026-11-17T15:10:00.000Z',
      },
    ];

    const audits = [
      {
        id: 'AUD-7001',
        campaignId: 'CMP-5001',
        copyId: 'CPY-3001',
        verdict: 'FAVORÁVEL',
        score: 96,
        accepted: true,
        acceptedBy: 'Diretor de Growth (Local)',
        acceptedAt: '2026-11-25T11:10:00.000Z',
        justification:
          'Copy e configuração de campanha em conformidade com LGPD, ECA Digital, Lei do Stalking (frequência 3x/semana) e Diretrizes Meta Ads. Nenhuma promessa milagrosa detectada.',
        findings: [],
        passedChecks: [
          { pillar: 'LGPD', label: 'Sem coleta abusiva ou indicação de compra de listas frias' },
          { pillar: 'ECA Digital', label: 'Linguagem profissional direcionada a público adulto (+18)' },
          { pillar: 'Lei do Stalking', label: 'Frequência semanal moderada (3x/semana) e sem coerção' },
          { pillar: 'Diretrizes de Plataformas', label: 'Sem garantias absolutas ou alegações médicas/financeiras irreais' },
        ],
        createdAt: '2026-11-25T11:05:00.000Z',
      },
      {
        id: 'AUD-7002',
        campaignId: 'CMP-5002',
        copyId: 'CPY-3002',
        verdict: 'DESFAVORÁVEL',
        score: 38,
        accepted: false,
        acceptedBy: '',
        acceptedAt: '',
        justification:
          'Foram detectados 3 alertas críticos na Variação 1 (promessa absoluta/antes e depois) e frequência semanal de remarketing igual a 7x/semana (risco de assédio digital). Ajuste a copy e reduza a frequência para liberar a campanha.',
        findings: [
          {
            severity: 'CRÍTICO',
            pillar: 'Diretrizes de Plataformas',
            rule: 'Promessa absoluta ou resultado garantido',
            excerpt: '"garantido 100%" / "cura definitiva"',
            recommendation: 'Substitua por benefícios comprovados e linguagem real (ex: "auxilia na uniformização da pele").',
          },
          {
            severity: 'CRÍTICO',
            pillar: 'Diretrizes de Plataformas',
            rule: 'Alegação de "Antes e Depois" sensacionalista',
            excerpt: '"antes e depois chocante"',
            recommendation: 'Remova comparações exageradas de antes/depois para evitar bloqueio no Meta Ads.',
          },
          {
            severity: 'ATENÇÃO',
            pillar: 'Lei do Stalking / Assédio Digital',
            rule: 'Frequência semanal elevada de remarketing',
            excerpt: 'Frequência configurada: 7 contatos/semana',
            recommendation: 'Reduza o teto de frequência para no máximo 4 exposições semanais e inclua opção de silenciar.',
          },
        ],
        passedChecks: [
          { pillar: 'LGPD', label: 'Sem menção a exposição indevida de dados sensíveis' },
          { pillar: 'ECA Digital', label: 'Sem direcionamento a menores de idade' },
        ],
        createdAt: '2026-11-28T16:45:00.000Z',
      },
    ];

    return {
      version: 1,
      user: null,
      products,
      leads,
      copies,
      mediaBlueprints,
      campaigns,
      credentials,
      audits,
    };
  }

  global.MSSeed = {
    buildSeedData,
  };
})(window);
