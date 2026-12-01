/**
 * Module 3: CRM & Inteligência de Dados (Local Heuristic Predictive Engine).
 * Connects Leads to Products (PRD-) and Campaigns (CMP-) via ID.
 */
(function (global) {
  const html = global.html;
  const Icon = global.Icon;
  const { useState } = global.React;
  const { SectionHeader, Badge, Modal } = global.MSUI;
  const { generateId } = global.MSUtils;
  const { analyzeLead } = global.MSCrmEngine;

  const STAGES = ['Topo de Funil', 'Qualificado', 'Carrinho Abandonado', 'Oportunidade', 'Cliente Recorrente'];

  function CRMModule({ state, setState, onNavigate, notify }) {
    const [selectedId, setSelectedId] = useState((state.leads[0] && state.leads[0].id) || '');
    const [filterProduct, setFilterProduct] = useState('ALL');
    const [modalOpen, setModalOpen] = useState(false);
    const [newLead, setNewLead] = useState({
      name: '',
      email: '',
      company: '',
      productId: (state.products[0] && state.products[0].id) || '',
      campaignId: (state.campaigns[0] && state.campaigns[0].id) || '',
      stage: 'Qualificado',
      clicks: 8,
      timeOnPage: 120,
      cartAbandonments: 0,
      emailOpenRate: 45,
      purchaseCount: 0,
      notes: '',
    });

    const filteredLeads = state.leads.filter((l) => filterProduct === 'ALL' || l.productId === filterProduct);
    const activeLead =
      state.leads.find((l) => l.id === selectedId) || filteredLeads[0] || state.leads[0] || null;
    const analysis = activeLead ? analyzeLead(activeLead) : null;

    function updateLeadMetric(leadId, patch) {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((l) =>
          l.id === leadId ? { ...l, ...patch, updatedAt: new Date().toISOString() } : l
        ),
      }));
    }

    function simulateEvent(eventType) {
      if (!activeLead) return;
      if (eventType === 'click') {
        updateLeadMetric(activeLead.id, {
          clicks: (activeLead.clicks || 0) + 5,
          timeOnPage: (activeLead.timeOnPage || 0) + 45,
        });
        notify(`Evento registrado em ${activeLead.id}: +5 cliques e +45s de leitura.`);
      } else if (eventType === 'abandon') {
        updateLeadMetric(activeLead.id, {
          cartAbandonments: (activeLead.cartAbandonments || 0) + 1,
          stage: 'Carrinho Abandonado',
        });
        notify(`Abandono de carrinho simulado em ${activeLead.id}.`, 'warn');
      } else if (eventType === 'open') {
        updateLeadMetric(activeLead.id, {
          emailOpenRate: Math.min(100, (activeLead.emailOpenRate || 0) + 15),
        });
        notify(`Abertura de e-mail aumentada para ${Math.min(100, (activeLead.emailOpenRate || 0) + 15)}%.`);
      } else if (eventType === 'purchase') {
        updateLeadMetric(activeLead.id, {
          purchaseCount: (activeLead.purchaseCount || 0) + 1,
          stage: 'Cliente Recorrente',
        });
        notify(`Conversão registrada para ${activeLead.id}!`);
      }
    }

    function handleCreateLead(e) {
      e.preventDefault();
      if (!newLead.name.trim()) return;
      const created = {
        ...newLead,
        id: generateId('LD', state.leads),
        name: newLead.name.trim(),
        clicks: Number(newLead.clicks) || 0,
        timeOnPage: Number(newLead.timeOnPage) || 0,
        cartAbandonments: Number(newLead.cartAbandonments) || 0,
        emailOpenRate: Number(newLead.emailOpenRate) || 0,
        purchaseCount: Number(newLead.purchaseCount) || 0,
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, leads: [created, ...prev.leads] }));
      setSelectedId(created.id);
      setModalOpen(false);
      notify(`Lead ${created.id} adicionado ao CRM.`);
    }

    function deleteLead(id) {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.filter((l) => l.id !== id),
      }));
      notify(`Lead ${id} removido.`, 'warn');
    }

    return html`
      <div className="space-y-6 ms-animate-in">
        <${SectionHeader}
          title="CRM & ANÁLISE PREDITIVA LOCAL."
          subtitle="Conecte leads a produtos (PRD-) e campanhas (CMP-). O motor heurístico calcula Lead Score (0-100), probabilidade de conversão e próxima melhor ação sem IA externa."
          action=${html`
            <button
              type="button"
              onClick=${() => setModalOpen(true)}
              className="ms-btn-pill-white px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <${Icon} name="user-plus" size=${16} />
              Novo Lead
            </button>
          `}
        />

        <!-- Filter Bar -->
        <div className="ms-panel p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <label className="text-xs font-semibold text-[#B5BFC9]">Filtrar por Produto:</label>
            <select
              value=${filterProduct}
              onChange=${(e) => setFilterProduct(e.target.value)}
              className="ms-input px-3 py-1.5 text-xs"
            >
              <option value="ALL">Todos os Produtos (${state.products.length})</option>
              ${state.products.map(
                (p) => html`<option key=${p.id} value=${p.id}>${p.id} — ${p.name}</option>`
              )}
            </select>
          </div>
          <div className="text-xs text-[#B5BFC9]">
            Motor: <span className="text-[#8BB3D9] font-semibold">Heurística Multi-Fator v1 (Local)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Left: Leads List -->
          <div className="lg:col-span-5 space-y-2.5">
            ${filteredLeads.map((lead) => {
              const res = analyzeLead(lead);
              const prod = state.products.find((p) => p.id === lead.productId);
              const isSelected = activeLead && activeLead.id === lead.id;
              return html`
                <button
                  key=${lead.id}
                  type="button"
                  onClick=${() => setSelectedId(lead.id)}
                  className=${`w-full text-left p-4 rounded border transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#46515D] border-[#8BB3D9] shadow-md'
                      : 'bg-[#3A444E] border-white/10 hover:bg-[#46515D]/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-mono text-[#8BB3D9]">${lead.id}</span>
                        <${Badge} variant=${res.tierColor}>${res.tier}</${Badge}>
                      </div>
                      <div className="text-sm font-bold text-[#F2F5F8] mt-1 truncate">${lead.name}</div>
                      <div className="text-xs text-[#B5BFC9] truncate">
                        ${lead.company || lead.email} • ${prod ? prod.id : 'Sem produto'}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="ms-tabular text-xl font-extrabold text-white">${res.score}</div>
                      <div className="text-[10px] uppercase text-[#84909D]">Score</div>
                    </div>
                  </div>
                </button>
              `;
            })}
          </div>

          <!-- Right: Behavioral Extraction + Predictive Analysis -->
          <div className="lg:col-span-7">
            ${!activeLead
              ? html`<div className="ms-panel p-8 text-center text-sm text-[#B5BFC9]">Selecione ou crie um lead.</div>`
              : html`
                  <div className="ms-panel p-6 space-y-6">
                    <!-- Header -->
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-white/10">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <${Badge} variant="blue">${activeLead.id}</${Badge}>
                          <${Badge} variant="muted">${activeLead.stage}</${Badge}>
                          ${activeLead.productId && html`<${Badge} variant="default">${activeLead.productId}</${Badge}>`}
                          ${activeLead.campaignId && html`<${Badge} variant="default">${activeLead.campaignId}</${Badge}>`}
                        </div>
                        <h2 className="text-xl font-bold text-[#F2F5F8]">${activeLead.name}</h2>
                        <p className="text-xs text-[#B5BFC9]">${activeLead.email} • ${activeLead.company}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick=${() =>
                            onNavigate('copy', {
                              productId: activeLead.productId,
                              leadId: activeLead.id,
                              objective: analysis.nextBestAction.recommendedObjective,
                              textType: analysis.nextBestAction.recommendedFormat,
                            })
                          }
                          className="ms-btn-blue px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <${Icon} name="sparkles" size=${14} />
                          Gerar Copy para Lead
                        </button>
                        <button
                          type="button"
                          onClick=${() => deleteLead(activeLead.id)}
                          className="p-2 rounded bg-[#D45D5D]/15 hover:bg-[#D45D5D]/30 text-[#F29191] border border-[#D45D5D]/30 cursor-pointer"
                          title="Excluir lead"
                        >
                          <${Icon} name="trash-2" size=${15} />
                        </button>
                      </div>
                    </div>

                    <!-- Predictive Output Strip -->
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-4 rounded bg-[#2B333B] border border-white/10">
                        <div className="text-[11px] uppercase tracking-wider text-[#84909D] font-semibold">
                          Lead Score
                        </div>
                        <div className="ms-tabular text-3xl font-extrabold text-white mt-1">
                          ${analysis.score}<span className="text-sm text-[#84909D] font-normal"> / 100</span>
                        </div>
                        <div className="mt-2 h-1.5 rounded-full bg-[#3A444E] overflow-hidden">
                          <div
                            className="h-full bg-[#4F80B0] transition-all"
                            style=${{ width: `${analysis.score}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="p-4 rounded bg-[#2B333B] border border-white/10">
                        <div className="text-[11px] uppercase tracking-wider text-[#84909D] font-semibold">
                          Prob. de Conversão
                        </div>
                        <div className="ms-tabular text-3xl font-extrabold text-[#8BB3D9] mt-1">
                          ${analysis.conversionProb}%
                        </div>
                        <div className="text-xs text-[#B5BFC9] mt-1">Classificação: ${analysis.tier}</div>
                      </div>

                      <div className="p-4 rounded bg-[#46515D] border border-[#4F80B0]/50">
                        <div className="text-[11px] uppercase tracking-wider text-[#8BB3D9] font-semibold">
                          Próxima Melhor Ação
                        </div>
                        <div className="text-sm font-bold text-white mt-1 leading-snug">
                          ${analysis.nextBestAction.title}
                        </div>
                        <div className="text-[11px] text-[#B5BFC9] mt-1">
                          ${analysis.nextBestAction.recommendedFormat}
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded bg-[#4F80B0]/15 border border-[#4F80B0]/35 text-xs text-[#F2F5F8]">
                      <strong>Diagnóstico Preditivo:</strong> ${analysis.nextBestAction.rationale}
                    </div>

                    <!-- Behavior Extraction & Simulator -->
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#F2F5F8]">
                          Extração & Simulação de Comportamento
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick=${() => simulateEvent('click')}
                            className="px-2.5 py-1 rounded bg-[#46515D] hover:bg-[#525D69] text-[11px] text-white border border-white/10 cursor-pointer"
                          >
                            +5 Cliques
                          </button>
                          <button
                            type="button"
                            onClick=${() => simulateEvent('open')}
                            className="px-2.5 py-1 rounded bg-[#46515D] hover:bg-[#525D69] text-[11px] text-white border border-white/10 cursor-pointer"
                          >
                            +15% E-mail
                          </button>
                          <button
                            type="button"
                            onClick=${() => simulateEvent('abandon')}
                            className="px-2.5 py-1 rounded bg-[#D9A441]/20 hover:bg-[#D9A441]/30 text-[11px] text-[#F0C975] border border-[#D9A441]/40 cursor-pointer"
                          >
                            +1 Abandono
                          </button>
                          <button
                            type="button"
                            onClick=${() => simulateEvent('purchase')}
                            className="px-2.5 py-1 rounded bg-[#4EA87A]/20 hover:bg-[#4EA87A]/30 text-[11px] text-[#7CD4A6] border border-[#4EA87A]/40 cursor-pointer"
                          >
                            +1 Compra
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#2B333B]/60 p-4 rounded border border-white/10">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#B5BFC9]">Cliques em Links / Anúncios</span>
                            <span className="ms-tabular font-bold text-white">${activeLead.clicks}</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="50"
                            value=${activeLead.clicks}
                            onInput=${(e) => updateLeadMetric(activeLead.id, { clicks: Number(e.target.value) })}
                            className="w-full accent-[#4F80B0]"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#B5BFC9]">Tempo Médio na Página (seg)</span>
                            <span className="ms-tabular font-bold text-white">${activeLead.timeOnPage}s</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="600"
                            step="10"
                            value=${activeLead.timeOnPage}
                            onInput=${(e) => updateLeadMetric(activeLead.id, { timeOnPage: Number(e.target.value) })}
                            className="w-full accent-[#4F80B0]"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#B5BFC9]">Taxa de Abertura de E-mail</span>
                            <span className="ms-tabular font-bold text-white">${activeLead.emailOpenRate}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value=${activeLead.emailOpenRate}
                            onInput=${(e) =>
                              updateLeadMetric(activeLead.id, { emailOpenRate: Number(e.target.value) })
                            }
                            className="w-full accent-[#4F80B0]"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#B5BFC9]">Abandonos de Carrinho</span>
                            <span className="ms-tabular font-bold text-white">${activeLead.cartAbandonments}</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="5"
                            value=${activeLead.cartAbandonments}
                            onInput=${(e) =>
                              updateLeadMetric(activeLead.id, { cartAbandonments: Number(e.target.value) })
                            }
                            className="w-full accent-[#D9A441]"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- Scoring Factor Breakdown -->
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-[#84909D] mb-2.5">
                        Composição Matemática do Score
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        ${analysis.factors.map(
                          (f, idx) => html`
                            <div key=${idx} className="p-2.5 rounded bg-[#46515D]/50 border border-white/10">
                              <div className="flex justify-between text-xs mb-1">
                                <span className="text-[#B5BFC9]">${f.label}</span>
                                <span className="ms-tabular text-white font-semibold">${f.value}/${f.max}</span>
                              </div>
                              <div className="h-1 rounded bg-[#2B333B] overflow-hidden">
                                <div
                                  className="h-full bg-[#8BB3D9]"
                                  style=${{ width: `${Math.round((f.value / f.max) * 100)}%` }}
                                ></div>
                              </div>
                            </div>
                          `
                        )}
                      </div>
                    </div>
                  </div>
                `}
          </div>
        </div>

        <${Modal} open=${modalOpen} title="Cadastrar Novo Lead no CRM" onClose=${() => setModalOpen(false)}>
          <form onSubmit=${handleCreateLead} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Nome *</label>
                <input
                  type="text"
                  required
                  value=${newLead.name}
                  onInput=${(e) => setNewLead({ ...newLead, name: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">E-mail</label>
                <input
                  type="email"
                  value=${newLead.email}
                  onInput=${(e) => setNewLead({ ...newLead, email: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Produto Vinculado (ID)</label>
                <select
                  value=${newLead.productId}
                  onChange=${(e) => setNewLead({ ...newLead, productId: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  ${state.products.map(
                    (p) => html`<option key=${p.id} value=${p.id}>${p.id} — ${p.name}</option>`
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Campanha Vinculada (ID)</label>
                <select
                  value=${newLead.campaignId}
                  onChange=${(e) => setNewLead({ ...newLead, campaignId: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  <option value="">Sem campanha</option>
                  ${state.campaigns.map(
                    (c) => html`<option key=${c.id} value=${c.id}>${c.id} — ${c.name}</option>`
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Estágio</label>
                <select
                  value=${newLead.stage}
                  onChange=${(e) => setNewLead({ ...newLead, stage: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  ${STAGES.map((st) => html`<option key=${st} value=${st}>${st}</option>`)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Empresa</label>
                <input
                  type="text"
                  value=${newLead.company}
                  onInput=${(e) => setNewLead({ ...newLead, company: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick=${() => setModalOpen(false)}
                className="px-4 py-2 rounded bg-[#3A444E] text-sm text-[#B5BFC9] cursor-pointer"
              >
                Cancelar
              </button>
              <button type="submit" className="ms-btn-blue px-5 py-2 text-sm cursor-pointer">
                Salvar Lead
              </button>
            </div>
          </form>
        </${Modal}>
      </div>
    `;
  }

  global.MSCrmModule = CRMModule;
})(window);
