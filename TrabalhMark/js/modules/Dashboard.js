/**
 * Module 1: Dashboard (Home) — Funnel overview, KPI Strip, Donut Chart, Audit Alerts, Quick Actions.
 */
(function (global) {
  const html = global.html;
  const Icon = global.Icon;
  const { Badge, DonutChart } = global.MSUI;

  function DashboardModule({ state, onNavigate }) {
    const { products, leads, copies, mediaBlueprints, campaigns, audits } = state;
    const { analyzeLead } = global.MSCrmEngine;

    const leadAnalyses = leads.map((l) => ({ lead: l, analysis: analyzeLead(l) }));
    const hotLeads = leadAnalyses.filter((x) => x.analysis.score >= 60).length;
    const avgScore = leadAnalyses.length
      ? Math.round(leadAnalyses.reduce((acc, x) => acc + x.analysis.score, 0) / leadAnalyses.length)
      : 0;

    const activeCampaigns = campaigns.filter((c) => c.status === 'Ativa').length;
    const auditCampaigns = campaigns.filter((c) => c.status === 'Em Auditoria').length;
    const draftCampaigns = campaigns.filter((c) => c.status === 'Rascunho').length;
    const pausedCampaigns = campaigns.filter((c) => c.status === 'Pausada').length;

    const pendingAuditItems = campaigns
      .map((c) => {
        const audit = audits.find((a) => a.campaignId === c.id);
        return { campaign: c, audit };
      })
      .filter(({ audit }) => !audit || audit.verdict !== 'FAVORÁVEL' || !audit.accepted);

    const funnelSteps = [
      {
        num: 1,
        label: 'Catálogo de Produtos',
        desc: `${products.length} item(ns) com ID único`,
        done: products.length > 0,
        tab: 'catalog',
      },
      {
        num: 2,
        label: 'CRM & Lead Scoring',
        desc: `${leads.length} leads analisados (média ${avgScore} pts)`,
        done: leads.length > 0,
        tab: 'crm',
      },
      {
        num: 3,
        label: 'Copy & Ideias (AIDA/PAS/BAB)',
        desc: `${copies.length} pacote(s) de copy gerados`,
        done: copies.length > 0,
        tab: 'copy',
      },
      {
        num: 4,
        label: 'Editor Visual & Storyboard',
        desc: `${mediaBlueprints.length} blueprint(s) criados`,
        done: mediaBlueprints.length > 0,
        tab: 'media',
      },
      {
        num: 5,
        label: 'Auditoria Jurídica & Ativação',
        desc: `${activeCampaigns} campanha(s) ativas e conformes`,
        done: activeCampaigns > 0,
        tab: 'auditor',
      },
    ];

    const donutSegments = [
      { label: 'Ativas', value: activeCampaigns, color: '#4F80B0' },
      { label: 'Em Auditoria', value: auditCampaigns, color: '#8BB3D9' },
      { label: 'Rascunho', value: draftCampaigns, color: '#E8EDF2' },
      { label: 'Pausadas', value: pausedCampaigns, color: '#525D69' },
    ];

    const quickTiles = [
      {
        title: 'Novo Produto',
        sub: 'Gerar ID no Catálogo',
        icon: 'package-plus',
        tab: 'catalog',
      },
      {
        title: 'Simular Lead',
        sub: 'Scoring Preditivo CRM',
        icon: 'activity',
        tab: 'crm',
      },
      {
        title: 'Gerar Copy',
        sub: '3 Variações + Prompt',
        icon: 'sparkles',
        tab: 'copy',
      },
      {
        title: 'Criar Criativo',
        sub: 'Canvas PNG & Storyboard',
        icon: 'image',
        tab: 'media',
      },
    ];

    return html`
      <div className="space-y-6 ms-animate-in">
        <!-- Hero Banner matching Wireframe Reference -->
        <section className="grid grid-cols-1 lg:grid-cols-12 border border-white/10 rounded-md overflow-hidden">
          <div className="lg:col-span-7 bg-[#323B44] p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#8BB3D9] uppercase tracking-wider mb-3">
                <${Icon} name="cpu" size=${15} />
                Motor Autónomo Offline • Zero Consumo de Tokens
              </div>
              <h1 className="ms-display-title text-3xl sm:text-4xl mb-3">
                AGÊNCIA DE MARKETING AUTÓNOMA.
              </h1>
              <p className="text-sm text-[#B5BFC9] max-w-xl leading-relaxed mb-6">
                Orquestração completa de produção digital conectada por ID único: do cadastro de
                produto e previsão de conversão no CRM até a auditoria jurídica automática antes do
                lançamento.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick=${() => onNavigate('copy')}
                className="ms-btn-pill-white px-6 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                Produzir Nova Copy
                <${Icon} name="arrow-right" size=${16} />
              </button>
              <button
                type="button"
                onClick=${() => onNavigate('campaigns')}
                className="px-5 py-2.5 rounded-full text-sm font-semibold border border-white/20 text-[#F2F5F8] hover:bg-white/10 transition cursor-pointer"
              >
                Abrir Gestor de Campanhas
              </button>
            </div>
          </div>

          <!-- Right Statistic Strip -->
          <div className="lg:col-span-5 bg-[#3A444E] p-7 sm:p-9 border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col justify-between">
            <div className="text-xs font-bold uppercase tracking-wider text-[#B5BFC9] mb-4">
              Métricas do Ecossistema Local
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="ms-tabular text-3xl font-extrabold text-white">${activeCampaigns}</div>
                <div className="text-xs text-[#B5BFC9] mt-0.5">Campanhas Ativas</div>
              </div>
              <div>
                <div className="ms-tabular text-3xl font-extrabold text-[#8BB3D9]">${hotLeads}</div>
                <div className="text-xs text-[#B5BFC9] mt-0.5">Leads Quentes/VIP</div>
              </div>
              <div>
                <div className="ms-tabular text-3xl font-extrabold text-white">${copies.length}</div>
                <div className="text-xs text-[#B5BFC9] mt-0.5">Copys Estruturadas</div>
              </div>
              <div>
                <div className="ms-tabular text-3xl font-extrabold text-[#F0C975]">${pendingAuditItems.length}</div>
                <div className="text-xs text-[#B5BFC9] mt-0.5">Alertas de Auditoria</div>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#B5BFC9]">
              <span>Score Médio CRM</span>
              <span className="ms-tabular font-bold text-white">${avgScore} / 100 pts</span>
            </div>
          </div>
        </section>

        <!-- Middle Row: Funnel Checklist + 2x2 Quick Actions -->
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Funnel Checklist (Reference Numbered List Style) -->
          <div className="lg:col-span-7 ms-panel p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#F2F5F8]">Funil de Produção Integrado</h2>
                <p className="text-xs text-[#B5BFC9]">Cada etapa compartilha o ID único do produto e da campanha</p>
              </div>
              <${Badge} variant="blue">Fluxo Ponta a Ponta</${Badge}>
            </div>

            <div className="space-y-2.5">
              ${funnelSteps.map(
                (step) => html`
                  <button
                    key=${step.num}
                    type="button"
                    onClick=${() => onNavigate(step.tab)}
                    className="w-full flex items-center justify-between gap-4 p-3 rounded bg-[#46515D]/70 hover:bg-[#525D69] border border-white/10 transition text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="ms-step-circle">${step.num}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#F2F5F8] truncate">${step.label}</div>
                        <div className="text-xs text-[#B5BFC9] truncate">${step.desc}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className=${`w-6 h-6 rounded-full flex items-center justify-center ${
                          step.done ? 'bg-[#4EA87A]/20 text-[#7CD4A6]' : 'bg-white/10 text-[#84909D]'
                        }`}
                      >
                        <${Icon} name=${step.done ? 'check' : 'clock'} size=${14} />
                      </span>
                      <${Icon} name="chevron-right" size=${16} className="text-[#B5BFC9]" />
                    </div>
                  </button>
                `
              )}
            </div>
          </div>

          <!-- 2x2 Quick Action Grid (Reference "All Advantages" 2x2 Tile Style) -->
          <div className="lg:col-span-5 ms-panel p-6 flex flex-col justify-between">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-[#F2F5F8]">Atalhos Rápidos</h2>
              <p className="text-xs text-[#B5BFC9]">Acesso direto às ferramentas de criação e análise</p>
            </div>
            <div className="grid grid-cols-2 gap-3.5 flex-1">
              ${quickTiles.map(
                (tile) => html`
                  <button
                    key=${tile.tab}
                    type="button"
                    onClick=${() => onNavigate(tile.tab)}
                    className="ms-card-slate hover:bg-[#5A6673] p-4 flex flex-col items-center justify-center text-center transition cursor-pointer group"
                  >
                    <div className="w-11 h-11 rounded border border-white/20 flex items-center justify-center mb-3 text-[#F2F5F8] group-hover:border-[#8BB3D9] group-hover:text-[#8BB3D9] transition">
                      <${Icon} name=${tile.icon} size=${22} strokeWidth=${1.6} />
                    </div>
                    <div className="text-sm font-bold text-[#F2F5F8]">${tile.title}</div>
                    <div className="text-[11px] text-[#B5BFC9] mt-0.5">${tile.sub}</div>
                  </button>
                `
              )}
            </div>
          </div>
        </div>

        <!-- Bottom Row: Donut Chart + Pending Audits -->
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 ms-panel p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-[#F2F5F8]">Distribuição de Campanhas</h2>
                <p className="text-xs text-[#B5BFC9]">Status operacional no Gestor e Auditor</p>
              </div>
              <button
                type="button"
                onClick=${() => onNavigate('campaigns')}
                className="text-xs text-[#8BB3D9] hover:text-white font-semibold cursor-pointer"
              >
                Ver todas →
              </button>
            </div>
            <${DonutChart} segments=${donutSegments} />
          </div>

          <div className="lg:col-span-6 ms-panel p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#F2F5F8]">Alertas de Auditoria Pendentes</h2>
                <p className="text-xs text-[#B5BFC9]">Campanhas bloqueadas até parecer FAVORÁVEL + aceite</p>
              </div>
              <${Badge} variant=${pendingAuditItems.length ? 'warn' : 'ok'}>
                ${pendingAuditItems.length} pendente(s)
              </${Badge}>
            </div>

            ${pendingAuditItems.length === 0
              ? html`
                  <div className="p-6 rounded bg-[#46515D]/50 border border-white/10 text-center text-sm text-[#B5BFC9]">
                    Todas as campanhas atuais estão auditadas e aprovadas.
                  </div>
                `
              : html`
                  <div className="space-y-2.5">
                    ${pendingAuditItems.map(({ campaign, audit }) => {
                      const isBad = audit && audit.verdict === 'DESFAVORÁVEL';
                      return html`
                        <div
                          key=${campaign.id}
                          className="p-3.5 rounded bg-[#46515D]/70 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-mono text-[#8BB3D9]">${campaign.id}</span>
                              <span className="text-sm font-semibold text-[#F2F5F8] truncate">
                                ${campaign.name}
                              </span>
                            </div>
                            <div className="text-xs text-[#B5BFC9] mt-1">
                              ${isBad
                                ? `Parecer DESFAVORÁVEL (${audit.findings.length} apontamentos críticos/atenção)`
                                : audit && !audit.accepted
                                ? 'Parecer Favorável aguardando termo de aceite do responsável'
                                : 'Aguardando primeira varredura de compliance'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick=${() => onNavigate('auditor', { campaignId: campaign.id })}
                            className="ms-btn-blue px-3.5 py-1.5 text-xs shrink-0 cursor-pointer"
                          >
                            Auditar Agora
                          </button>
                        </div>
                      `;
                    })}
                  </div>
                `}
          </div>
        </div>
      </div>
    `;
  }

  global.MSDashboardModule = DashboardModule;
})(window);
