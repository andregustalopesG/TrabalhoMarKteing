/**
 * Local Compliance & Legal Audit Engine (Zero External AI).
 * Evaluates copy and campaign settings against:
 *  - LGPD
 *  - ECA Digital
 *  - Lei do Stalking / Assédio Digital
 *  - Diretrizes de Plataformas (Meta/Google/TikTok)
 */
(function (global) {
  const RULES = [
    // Diretrizes de Plataformas
    {
      severity: 'CRÍTICO',
      pillar: 'Diretrizes de Plataformas',
      rule: 'Promessa absoluta ou resultado milagroso',
      patterns: [
        /garantido\s*100%/gi,
        /100%\s*garantido/gi,
        /resultado\s+milagroso/gi,
        /cura\s+definitiva/gi,
        /sem\s+nenhum\s+esfor[çc]o/gi,
        /dinheiro\s+f[áa]cil/gi,
        /fique\s+rico/gi,
        /enriquecimento\s+r[áa]pido/gi,
      ],
      recommendation:
        'Substitua promessas absolutas por benefícios mensuráveis e reais, evitando alegações médicas ou financeiras garantidas.',
    },
    {
      severity: 'CRÍTICO',
      pillar: 'Diretrizes de Plataformas',
      rule: 'Alegação sensacionalista de "Antes e Depois"',
      patterns: [/antes\s+e\s+depois\s+chocante/gi, /antes\s+e\s+depois\s+milagroso/gi, /transforma[çc][ãa]o\s+em\s+24h/gi],
      recommendation:
        'Evite comparativos exagerados de antes e depois ou prazos irreais que violam políticas de anúncios da Meta e Google.',
    },
    {
      severity: 'ATENÇÃO',
      pillar: 'Diretrizes de Plataformas',
      rule: 'Pressão de urgência excessiva / linguagem spam',
      patterns: [/compre\s+j[áa]\s+antes\s+que\s+voc[êe]\s+perca/gi, /[úu]ltimo\s+aviso\s+de\s+hoje/gi, /clique\s+aqui\s+agora\s+mesmo!!!/gi],
      recommendation:
        'Prefira urgência factual baseada em cronograma real de lote ou encerramento de turma, sem tom alarmista.',
    },

    // LGPD
    {
      severity: 'CRÍTICO',
      pillar: 'LGPD',
      rule: 'Indício de uso de base comprada ou coleta sem consentimento',
      patterns: [
        /lista\s+comprada/gi,
        /compramos\s+seu\s+contato/gi,
        /sem\s+precisar\s+de\s+autoriza[çc][ãa]o/gi,
        /dados\s+vazados/gi,
        /envio\s+em\s+massa\s+sem\s+opt-?out/gi,
      ],
      recommendation:
        'Assegure base legal (consentimento ou legítimo interesse documentado) e inclua mecanismo claro de descadastro (opt-out).',
    },
    {
      severity: 'ATENÇÃO',
      pillar: 'LGPD',
      rule: 'Solicitação potencial de dados pessoais sensíveis na peça',
      patterns: [/informe\s+seu\s+cpf/gi, /mande\s+foto\s+do\s+documento/gi, /hist[óo]rico\s+m[ée]dico\s+por\s+dm/gi],
      recommendation:
        'Não solicite documentos ou dados sensíveis em formulários abertos ou mensagens diretas sem política de privacidade explícita.',
    },

    // ECA Digital
    {
      severity: 'CRÍTICO',
      pillar: 'ECA Digital',
      rule: 'Apelo comercial direcionado a menores de idade ou linguagem inadequada',
      patterns: [
        /para\s+crian[çc]as\s+comprarem\s+sozinhas/gi,
        /pe[çc]a\s+o\s+cart[ãa]o\s+dos\s+seus\s+pais/gi,
        /menor\s+de\s+18\s+pode\s+apostar/gi,
        /p[úu]blico\s+infantil\s+urgente/gi,
      ],
      recommendation:
        'Remova qualquer apelo imperativo de compra direcionado a crianças/adolescentes conforme o ECA e diretrizes de proteção infantil.',
    },

    // Lei do Stalking / Assédio Digital
    {
      severity: 'CRÍTICO',
      pillar: 'Lei do Stalking / Assédio Digital',
      rule: 'Linguagem persecutória ou intimidadora em remarketing',
      patterns: [
        /sabemos\s+onde\s+voc[êe]\s+est[áa]/gi,
        /vamos\s+te\s+mandar\s+mensagem\s+todo\s+dia/gi,
        /n[ãa]o\s+vamos\s+parar\s+de\s+te\s+procurar/gi,
      ],
      recommendation:
        'Elimine expressões que sugiram vigilância invasiva ou insistência compulsiva.',
    },
  ];

  function runComplianceAudit({ text, campaign, copy }) {
    const combinedText = [
      text || '',
      copy ? copy.externalPrompt || '' : '',
      copy && Array.isArray(copy.variations)
        ? copy.variations.map((v) => `${v.headline}\n${v.body}\n${v.cta}`).join('\n')
        : '',
      campaign ? `${campaign.name || ''} ${campaign.audience || ''} ${campaign.adSetName || ''}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const findings = [];

    for (const rule of RULES) {
      const matched = [];
      for (const regex of rule.patterns) {
        regex.lastIndex = 0;
        const m = combinedText.match(regex);
        if (m && m.length) {
          matched.push(...m);
        }
      }
      if (matched.length > 0) {
        findings.push({
          severity: rule.severity,
          pillar: rule.pillar,
          rule: rule.rule,
          excerpt: matched.slice(0, 3).map((s) => `"${s}"`).join(' / '),
          recommendation: rule.recommendation,
        });
      }
    }

    // Check campaign frequency (Lei do Stalking / Assédio Digital)
    const weeklyFreq = campaign ? Number(campaign.weeklyFrequency) || 0 : 0;
    if (weeklyFreq >= 8) {
      findings.push({
        severity: 'CRÍTICO',
        pillar: 'Lei do Stalking / Assédio Digital',
        rule: 'Frequência abusiva de contato/remarketing',
        excerpt: `Frequência configurada: ${weeklyFreq} exposições/semana (limite seguro <= 5)`,
        recommendation: 'Reduza a frequência semanal para 3 a 5 exposições e respeite janelas de descanso.',
      });
    } else if (weeklyFreq >= 6) {
      findings.push({
        severity: 'ATENÇÃO',
        pillar: 'Lei do Stalking / Assédio Digital',
        rule: 'Frequência semanal elevada de remarketing',
        excerpt: `Frequência configurada: ${weeklyFreq} exposições/semana`,
        recommendation: 'Considere reduzir o teto para <= 5 contatos/semana para evitar fadiga ou sensação de perseguição.',
      });
    }

    // Check audience age targeting for ECA Digital
    if (campaign && campaign.audience && /\b(12|13|14|15|16|17)\s*anos\b|\binfantil\b|\badolescente/i.test(campaign.audience)) {
      findings.push({
        severity: 'CRÍTICO',
        pillar: 'ECA Digital',
        rule: 'Segmentação de público envolvendo menores de 18 anos',
        excerpt: `Público-alvo: "${campaign.audience}"`,
        recommendation: 'Ajuste a faixa etária da segmentação para +18 anos ou aplique revisão jurídica específica.',
      });
    }

    // Check if email marketing lacks opt-out mention when copy is Email
    if (copy && copy.textType === 'E-mail Marketing' && !/descadastr|opt-?out|sair da lista|cancelar inscri/i.test(combinedText)) {
      findings.push({
        severity: 'ATENÇÃO',
        pillar: 'LGPD',
        rule: 'Lembrete de rodapé de descadastro (Opt-out)',
        excerpt: 'E-mail Marketing sem menção explícita a link de descadastro no rascunho',
        recommendation: 'Certifique-se de incluir link visível de descadastro no rodapé do disparo.',
      });
    }

    const criticalCount = findings.filter((f) => f.severity === 'CRÍTICO').length;
    const warnCount = findings.filter((f) => f.severity === 'ATENÇÃO').length;

    const score = Math.max(10, 100 - criticalCount * 28 - warnCount * 10);
    const verdict = criticalCount === 0 ? 'FAVORÁVEL' : 'DESFAVORÁVEL';

    const pillars = ['LGPD', 'ECA Digital', 'Lei do Stalking / Assédio Digital', 'Diretrizes de Plataformas'];
    const failedPillars = new Set(findings.map((f) => f.pillar));
    const passedChecks = [];
    for (const p of pillars) {
      if (!failedPillars.has(p)) {
        passedChecks.push({
          pillar: p,
          label: `Nenhuma não-conformidade detectada em ${p}`,
        });
      }
    }

    const justification =
      verdict === 'FAVORÁVEL'
        ? warnCount === 0
          ? 'Peça e parâmetros aprovados integralmente nos 4 pilares regulatórios (LGPD, ECA Digital, Lei do Stalking e Diretrizes de Plataformas).'
          : `Parecer favorável com ${warnCount} ponto(s) de atenção recomendados. Nenhum bloqueio crítico impeditivo.`
        : `Parecer DESFAVORÁVEL: ${criticalCount} ocorrência(s) crítica(s) e ${warnCount} alerta(s) identificados. Corrija os trechos apontados antes de ativar a campanha.`;

    return {
      verdict,
      score,
      findings,
      passedChecks,
      justification,
    };
  }

  global.MSAuditEngine = {
    runComplianceAudit,
  };
})(window);
