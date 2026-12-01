/**
 * Module 6: Gestor de Campanhas (Kanban / Table, Ads Simulator, Encrypted Credential Vault, Auditor Gate).
 */
(function (global) {
  const html = global.html;
  const Icon = global.Icon;
  const { useState } = global.React;
  const { SectionHeader, Badge, Modal } = global.MSUI;
  const { generateId, formatBRL } = global.MSUtils;
  const { encryptLocal, decryptLocal, maskSecret } = global.MSCrypto;

  const STATUS_COLS = ['Rascunho', 'Em Auditoria', 'Ativa', 'Pausada'];

  function CampaignManagerModule({ state, setState, onNavigate, notify }) {
    const [subTab, setSubTab] = useState('campaigns'); // 'campaigns' | 'vault'
    const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table'
    const [campModalOpen, setCampModalOpen] = useState(false);
    const [credModalOpen, setCredModalOpen] = useState(false);
    const [revealedIds, setRevealedIds] = useState({});

    const [newCamp, setNewCamp] = useState({
      name: '',
      productId: (state.products[0] && state.products[0].id) || '',
      copyId: (state.copies[0] && state.copies[0].id) || '',
      mediaId: (state.mediaBlueprints[0] && state.mediaBlueprints[0].id) || '',
      type: 'Tráfego Pago',
      channel: 'Meta Ads & Instagram',
      budgetDaily: 150,
      durationDays: 15,
      weeklyFrequency: 3,
      audience: 'Público qualificado +18 anos, interesses comerciais',
      adSetName: 'Conjunto 01 — Conversão Direta',
      credentialId: (state.credentials[0] && state.credentials[0].id) || '',
    });

    const [newCred, setNewCred] = useState({
      platform: 'Meta Ads (Business Manager)',
      accountId: '',
      pixelId: '',
      url: 'https://business.facebook.com/',
      loginEmail: '',
      secret: '',
      notes: '',
    });

    function getAuditForCampaign(campId) {
      const matches = state.audits.filter((a) => a.campaignId === campId);
      return matches[0] || null;
    }

    function handleActivateCampaign(camp) {
      const audit = getAuditForCampaign(camp.id);
      if (!camp.copyId) {
        notify(`Campanha ${camp.id} precisa de uma Copy (CPY-) vinculada antes de ativar.`, 'error');
        return;
      }
      if (!audit) {
        notify(
          `Bloqueado: A campanha ${camp.id} ainda não passou pelo Auditor Jurídico. Redirecionando para auditoria.`,
          'warn'
        );
        onNavigate('auditor', { campaignId: camp.id });
        return;
      }
      if (audit.verdict !== 'FAVORÁVEL') {
        notify(
          `Bloqueado pelo Auditor: Parecer atual é DESFAVORÁVEL (${audit.findings.length} alerta(s)). Corrija antes de ativar.`,
          'error'
        );
        onNavigate('auditor', { campaignId: camp.id });
        return;
      }
      if (!audit.accepted) {
        notify(
          `Bloqueado: Parecer Favorável encontrado, mas falta assinar o Termo de Responsabilidade no Auditor.`,
          'warn'
        );
        onNavigate('auditor', { campaignId: camp.id });
        return;
      }

      setState((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((c) => (c.id === camp.id ? { ...c, status: 'Ativa' } : c)),
      }));
      notify(`Campanha ${camp.id} validada pelo Auditor e ATIVADA!`);
    }

    function changeStatus(campId, status) {
      if (status === 'Ativa') {
        const camp = state.campaigns.find((c) => c.id === campId);
        if (camp) handleActivateCampaign(camp);
        return;
      }
      setState((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((c) => (c.id === campId ? { ...c, status } : c)),
      }));
      notify(`Status de ${campId} alterado para ${status}.`);
    }

    function handleCreateCampaign(e) {
      e.preventDefault();
      if (!newCamp.name.trim()) return;
      const created = {
        ...newCamp,
        id: generateId('CMP', state.campaigns),
        name: newCamp.name.trim(),
        budgetDaily: newCamp.type === 'Orgânico' ? 0 : Number(newCamp.budgetDaily) || 0,
        durationDays: Number(newCamp.durationDays) || 15,
        weeklyFrequency: Number(newCamp.weeklyFrequency) || 3,
        status: 'Em Auditoria',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        campaigns: [created, ...prev.campaigns],
      }));
      setCampModalOpen(false);
      notify(`Campanha ${created.id} criada em status "Em Auditoria".`);
    }

    function handleCreateCredential(e) {
      e.preventDefault();
      if (!newCred.accountId.trim()) return;
      const created = {
        id: generateId('CRD', state.credentials),
        platform: newCred.platform.trim(),
        accountId: newCred.accountId.trim(),
        pixelId: newCred.pixelId.trim(),
        url: newCred.url.trim(),
        loginEmail: newCred.loginEmail.trim(),
        encryptedSecret: encryptLocal(newCred.secret.trim() || 'TOKEN-LOCAL'),
        notes: newCred.notes.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        credentials: [created, ...prev.credentials],
      }));
      setCredModalOpen(false);
      setNewCred({
        platform: 'Meta Ads (Business Manager)',
        accountId: '',
        pixelId: '',
        url: 'https://business.facebook.com/',
        loginEmail: '',
        secret: '',
        notes: '',
      });
      notify(`Credencial ${created.id} criptografada e salva no Cofre Local.`);
    }

    function toggleReveal(id) {
      setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    }

    function deleteCredential(id) {
      setState((prev) => ({
        ...prev,
        credentials: prev.credentials.filter((c) => c.id !== id),
      }));
      notify(`Credencial ${id} removida do cofre.`, 'warn');
    }

    // Ads Simulator projection
    const totalBudget = (Number(newCamp.budgetDaily) || 0) * (Number(newCamp.durationDays) || 1);
    const estReach = newCamp.type === 'Orgânico' ? 4800 : Math.round(totalBudget * 42);
    const estClicks = Math.round(estReach * 0.018);

    function renderCampaignCard(camp) {
      const audit = getAuditForCampaign(camp.id);
      const prod = state.products.find((p) => p.id === camp.productId);
      const isApproved = audit && audit.verdict === 'FAVORÁVEL' && audit.accepted;
      const totalCampBudget = (Number(camp.budgetDaily) || 0) * (Number(camp.durationDays) || 1);

      return html`
        <div key=${camp.id} className="p-4 rounded bg-[#2B333B] border border-white/10 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                <span className="text-[11px] font-mono text-[#8BB3D9] font-bold">${camp.id}</span>
                <${Badge} variant=${camp.type === 'Tráfego Pago' ? 'blue' : 'muted'}>${camp.type}</${Badge}>
              </div>
              <h4 className="text-sm font-bold text-[#F2F5F8] leading-snug">${camp.name}</h4>
            </div>
          </div>

          <div className="text-xs text-[#B5BFC9] space-y-1">
            <div>Canal: <strong className="text-white">${camp.channel}</strong></div>
            <div>Produto: <span className="text-[#8BB3D9]">${prod ? `${prod.id} (${prod.name})` : camp.productId || '—'}</span></div>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="px-2 py-0.5 rounded bg-[#3A444E] text-[11px]">Copy: ${camp.copyId || 'N/A'}</span>
              <span className="px-2 py-0.5 rounded bg-[#3A444E] text-[11px]">Mídia: ${camp.mediaId || 'N/A'}</span>
            </div>
          </div>

          <div className="p-2.5 rounded bg-[#3A444E]/60 border border-white/10 flex items-center justify-between text-xs">
            <span className="text-[#B5BFC9]">
              ${camp.type === 'Tráfego Pago' ? `Orçamento (${camp.durationDays}d)` : 'Distribuição'}
            </span>
            <span className="ms-tabular font-bold text-white">
              ${camp.type === 'Tráfego Pago' ? formatBRL(totalCampBudget) : `${camp.weeklyFrequency}x / sem`}
            </span>
          </div>

          <!-- Auditor Gate Status -->
          <div className="flex items-center justify-between gap-2 pt-1">
            ${isApproved
              ? html`<${Badge} variant="ok"><${Icon} name="shield-check" size=${12} /> Auditoria OK</${Badge}>`
              : audit && audit.verdict === 'DESFAVORÁVEL'
              ? html`<${Badge} variant="err"><${Icon} name="shield-alert" size=${12} /> Desfavorável</${Badge}>`
              : html`<${Badge} variant="warn"><${Icon} name="clock" size=${12} /> Requer Auditoria</${Badge}>`}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick=${() => onNavigate('auditor', { campaignId: camp.id })}
                className="px-2.5 py-1 rounded bg-[#46515D] hover:bg-[#525D69] text-[11px] text-white cursor-pointer"
              >
                Auditar
              </button>
              ${camp.status !== 'Ativa'
                ? html`
                    <button
                      type="button"
                      onClick=${() => handleActivateCampaign(camp)}
                      className="ms-btn-blue px-2.5 py-1 text-[11px] cursor-pointer"
                    >
                      Ativar
                    </button>
                  `
                : html`
                    <button
                      type="button"
                      onClick=${() => changeStatus(camp.id, 'Pausada')}
                      className="px-2.5 py-1 rounded bg-[#D9A441]/20 text-[#F0C975] text-[11px] border border-[#D9A441]/40 cursor-pointer"
                    >
                      Pausar
                    </button>
                  `}
            </div>
          </div>
        </div>
      `;
    }

    return html`
      <div className="space-y-6 ms-animate-in">
        <${SectionHeader}
          title="GESTOR DE CAMPANHAS & COFRE."
          subtitle="Organize campanhas orgânicas e pagas, simule orçamento e armazene acessos criptografados localmente. O botão Ativar exige aprovação prévia do Auditor."
          action=${html`
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick=${() => setCredModalOpen(true)}
                className="px-4 py-2.5 rounded-full bg-[#46515D] hover:bg-[#525D69] text-sm font-semibold text-white border border-white/15 inline-flex items-center gap-2 cursor-pointer"
              >
                <${Icon} name="key-round" size=${15} />
                Nova Credencial
              </button>
              <button
                type="button"
                onClick=${() => setCampModalOpen(true)}
                className="ms-btn-pill-white px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <${Icon} name="plus" size=${16} />
                Nova Campanha
              </button>
            </div>
          `}
        />

        <!-- Sub-navigation Tabs -->
        <div className="flex flex-wrap items-center justify-between gap-3 ms-panel p-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick=${() => setSubTab('campaigns')}
              className=${`px-4 py-2 rounded text-xs font-bold uppercase tracking-wider cursor-pointer ${
                subTab === 'campaigns' ? 'bg-[#4F80B0] text-white' : 'text-[#B5BFC9] hover:bg-[#46515D]'
              }`}
            >
              Painel de Campanhas (${state.campaigns.length})
            </button>
            <button
              type="button"
              onClick=${() => setSubTab('vault')}
              className=${`px-4 py-2 rounded text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer ${
                subTab === 'vault' ? 'bg-[#4F80B0] text-white' : 'text-[#B5BFC9] hover:bg-[#46515D]'
              }`}
            >
              <${Icon} name="lock" size=${13} />
              Cofre de Credenciais (${state.credentials.length})
            </button>
          </div>

          ${subTab === 'campaigns' &&
          html`
            <div className="flex items-center gap-1 bg-[#2B333B] p-1 rounded border border-white/10">
              <button
                type="button"
                onClick=${() => setViewMode('kanban')}
                className=${`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                  viewMode === 'kanban' ? 'bg-[#46515D] text-white' : 'text-[#84909D]'
                }`}
              >
                Kanban
              </button>
              <button
                type="button"
                onClick=${() => setViewMode('table')}
                className=${`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                  viewMode === 'table' ? 'bg-[#46515D] text-white' : 'text-[#84909D]'
                }`}
              >
                Tabela
              </button>
            </div>
          `}
        </div>

        <!-- Campaigns View -->
        ${subTab === 'campaigns' &&
        (viewMode === 'kanban'
          ? html`
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                ${STATUS_COLS.map((col) => {
                  const items = state.campaigns.filter((c) => c.status === col);
                  return html`
                    <div key=${col} className="ms-panel p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between pb-2 border-b border-white/10">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#F2F5F8]">${col}</span>
                        <span className="ms-tabular text-xs font-bold px-2 py-0.5 rounded-full bg-[#2B333B] text-[#8BB3D9]">
                          ${items.length}
                        </span>
                      </div>
                      <div className="space-y-3">
                        ${items.length === 0
                          ? html`<div className="text-xs text-[#84909D] py-6 text-center">Vazio</div>`
                          : items.map((camp) => renderCampaignCard(camp))}
                      </div>
                    </div>
                  `;
                })}
              </div>
            `
          : html`
              <div className="ms-panel overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#84909D]">
                      <th className="p-4">ID / Campanha</th>
                      <th className="p-4">Tipo & Canal</th>
                      <th className="p-4">Vínculos</th>
                      <th className="p-4">Orçamento</th>
                      <th className="p-4">Auditoria</th>
                      <th className="p-4">Status / Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-xs">
                    ${state.campaigns.map((camp) => {
                      const audit = getAuditForCampaign(camp.id);
                      const isApproved = audit && audit.verdict === 'FAVORÁVEL' && audit.accepted;
                      return html`
                        <tr key=${camp.id} className="hover:bg-[#46515D]/40">
                          <td className="p-4">
                            <div className="font-mono text-[#8BB3D9] font-bold">${camp.id}</div>
                            <div className="font-semibold text-white text-sm">${camp.name}</div>
                          </td>
                          <td className="p-4 text-[#B5BFC9]">
                            <div>${camp.type}</div>
                            <div className="text-[11px] text-[#84909D]">${camp.channel}</div>
                          </td>
                          <td className="p-4 text-[#B5BFC9] font-mono">
                            <div>PRD: ${camp.productId || '—'}</div>
                            <div>CPY: ${camp.copyId || '—'}</div>
                          </td>
                          <td className="p-4 ms-tabular font-bold text-white">
                            ${camp.type === 'Tráfego Pago'
                              ? formatBRL((Number(camp.budgetDaily) || 0) * (Number(camp.durationDays) || 1))
                              : 'Orgânico'}
                          </td>
                          <td className="p-4">
                            ${isApproved
                              ? html`<${Badge} variant="ok">FAVORÁVEL • Aceito</${Badge}>`
                              : audit
                              ? html`<${Badge} variant="err">${audit.verdict}</${Badge}>`
                              : html`<${Badge} variant="warn">Pendente</${Badge}>`}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <${Badge} variant=${camp.status === 'Ativa' ? 'ok' : 'default'}>${camp.status}</${Badge}>
                              ${camp.status !== 'Ativa' &&
                              html`
                                <button
                                  type="button"
                                  onClick=${() => handleActivateCampaign(camp)}
                                  className="ms-btn-blue px-3 py-1 text-xs cursor-pointer"
                                >
                                  Ativar
                                </button>
                              `}
                            </div>
                          </td>
                        </tr>
                      `;
                    })}
                  </tbody>
                </table>
              </div>
            `)}

        <!-- Encrypted Credential Vault View -->
        ${subTab === 'vault' &&
        html`
          <div className="space-y-4">
            <div className="p-4 rounded bg-[#4F80B0]/15 border border-[#4F80B0]/40 flex items-center gap-3 text-xs text-[#F2F5F8]">
              <${Icon} name="shield" size=${18} className="text-[#8BB3D9]" />
              <span>
                Cofre Local Criptografado: tokens e chaves de acesso são cifrados localmente antes de gravar no
                navegador. Nenhum dado trafega para servidores externos.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              ${state.credentials.map((cred) => {
                const isShown = !!revealedIds[cred.id];
                const plain = decryptLocal(cred.encryptedSecret);
                return html`
                  <div key=${cred.id} className="ms-panel p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <${Badge} variant="blue">${cred.id}</${Badge}>
                        <h3 className="text-base font-bold text-white mt-1.5">${cred.platform}</h3>
                      </div>
                      <button
                        type="button"
                        onClick=${() => deleteCredential(cred.id)}
                        className="p-1.5 rounded bg-[#D45D5D]/15 text-[#F29191] hover:bg-[#D45D5D]/30 cursor-pointer"
                        title="Remover credencial"
                      >
                        <${Icon} name="trash-2" size=${14} />
                      </button>
                    </div>

                    <div className="space-y-1.5 text-xs bg-[#2B333B] p-3 rounded border border-white/10">
                      <div className="flex justify-between">
                        <span className="text-[#84909D]">Conta / ID:</span>
                        <span className="font-mono text-white">${cred.accountId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#84909D]">Pixel / Tag:</span>
                        <span className="font-mono text-[#8BB3D9]">${cred.pixelId || '—'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#84909D]">Login:</span>
                        <span className="text-[#B5BFC9] truncate max-w-[160px]">${cred.loginEmail || '—'}</span>
                      </div>
                    </div>

                    <div className="p-3 rounded bg-[#46515D]/60 border border-white/10">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] uppercase tracking-wider text-[#84909D] font-semibold">
                          Segredo / Token (Cifrado)
                        </span>
                        <button
                          type="button"
                          onClick=${() => toggleReveal(cred.id)}
                          className="text-xs text-[#8BB3D9] hover:text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          <${Icon} name=${isShown ? 'eye-off' : 'eye'} size=${13} />
                          ${isShown ? 'Ocultar' : 'Revelar'}
                        </button>
                      </div>
                      <div className="font-mono text-xs text-white break-all">
                        ${isShown ? plain : maskSecret(plain)}
                      </div>
                    </div>

                    ${cred.notes && html`<p className="text-xs text-[#B5BFC9]">${cred.notes}</p>`}
                  </div>
                `;
              })}
            </div>
          </div>
        `}

        <!-- Modal: Create Campaign + Ads Simulator -->
        <${Modal}
          open=${campModalOpen}
          title="Nova Campanha & Simulador de Ads"
          onClose=${() => setCampModalOpen(false)}
          maxWidth="max-w-2xl"
        >
          <form onSubmit=${handleCreateCampaign} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Nome da Campanha *</label>
                <input
                  type="text"
                  required
                  value=${newCamp.name}
                  onInput=${(e) => setNewCamp({ ...newCamp, name: e.target.value })}
                  placeholder="Ex: Conversão Direta — Produto X"
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Modalidade</label>
                <select
                  value=${newCamp.type}
                  onChange=${(e) => setNewCamp({ ...newCamp, type: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  <option value="Tráfego Pago">Tráfego Pago (Ads)</option>
                  <option value="Orgânico">Orgânico (Social/Conteúdo)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Produto (PRD-)</label>
                <select
                  value=${newCamp.productId}
                  onChange=${(e) => setNewCamp({ ...newCamp, productId: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  ${state.products.map(
                    (p) => html`<option key=${p.id} value=${p.id}>${p.id} — ${p.name}</option>`
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Copy (CPY-)</label>
                <select
                  value=${newCamp.copyId}
                  onChange=${(e) => setNewCamp({ ...newCamp, copyId: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  <option value="">Sem copy vinculada</option>
                  ${state.copies.map(
                    (c) => html`<option key=${c.id} value=${c.id}>${c.id} — ${c.textType}</option>`
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Criativo (MED-)</label>
                <select
                  value=${newCamp.mediaId}
                  onChange=${(e) => setNewCamp({ ...newCamp, mediaId: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  <option value="">Sem mídia vinculada</option>
                  ${state.mediaBlueprints.map(
                    (m) => html`<option key=${m.id} value=${m.id}>${m.id} — ${m.mediaType}</option>`
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Orçamento Diário (R$)</label>
                <input
                  type="number"
                  min="0"
                  disabled=${newCamp.type === 'Orgânico'}
                  value=${newCamp.budgetDaily}
                  onInput=${(e) => setNewCamp({ ...newCamp, budgetDaily: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Duração (Dias)</label>
                <input
                  type="number"
                  min="1"
                  value=${newCamp.durationDays}
                  onInput=${(e) => setNewCamp({ ...newCamp, durationDays: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Frequência / Semana</label>
                <input
                  type="number"
                  min="1"
                  max="14"
                  value=${newCamp.weeklyFrequency}
                  onInput=${(e) => setNewCamp({ ...newCamp, weeklyFrequency: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Canal / Plataforma</label>
                <input
                  type="text"
                  value=${newCamp.channel}
                  onInput=${(e) => setNewCamp({ ...newCamp, channel: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Credencial do Cofre</label>
                <select
                  value=${newCamp.credentialId}
                  onChange=${(e) => setNewCamp({ ...newCamp, credentialId: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  <option value="">Selecionar depois</option>
                  ${state.credentials.map(
                    (cr) => html`<option key=${cr.id} value=${cr.id}>${cr.id} — ${cr.platform}</option>`
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Segmentação de Público & Conjunto</label>
              <input
                type="text"
                value=${newCamp.audience}
                onInput=${(e) => setNewCamp({ ...newCamp, audience: e.target.value })}
                className="ms-input w-full px-3 py-2 text-sm"
              />
            </div>

            <!-- Live Ads Simulator Box -->
            <div className="p-3.5 rounded bg-[#2B333B] border border-[#4F80B0]/40 grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-[11px] text-[#84909D]">Investimento Total</div>
                <div className="ms-tabular text-sm font-bold text-white">${formatBRL(totalBudget)}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#84909D]">Alcance Estimado</div>
                <div className="ms-tabular text-sm font-bold text-[#8BB3D9]">${estReach.toLocaleString('pt-BR')}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#84909D]">Cliques Estimados</div>
                <div className="ms-tabular text-sm font-bold text-[#7CD4A6]">${estClicks.toLocaleString('pt-BR')}</div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick=${() => setCampModalOpen(false)}
                className="px-4 py-2 rounded bg-[#3A444E] text-sm text-[#B5BFC9] cursor-pointer"
              >
                Cancelar
              </button>
              <button type="submit" className="ms-btn-blue px-5 py-2 text-sm cursor-pointer">
                Criar em Auditoria
              </button>
            </div>
          </form>
        </${Modal}>

        <!-- Modal: Create Credential -->
        <${Modal} open=${credModalOpen} title="Adicionar Credencial ao Cofre Local" onClose=${() => setCredModalOpen(false)}>
          <form onSubmit=${handleCreateCredential} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Plataforma</label>
              <input
                type="text"
                required
                value=${newCred.platform}
                onInput=${(e) => setNewCred({ ...newCred, platform: e.target.value })}
                placeholder="Ex: TikTok Ads, Meta Ads"
                className="ms-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">ID da Conta *</label>
                <input
                  type="text"
                  required
                  value=${newCred.accountId}
                  onInput=${(e) => setNewCred({ ...newCred, accountId: e.target.value })}
                  placeholder="act_123456"
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Pixel / Tag ID</label>
                <input
                  type="text"
                  value=${newCred.pixelId}
                  onInput=${(e) => setNewCred({ ...newCred, pixelId: e.target.value })}
                  placeholder="px_98765"
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">E-mail de Acesso</label>
                <input
                  type="text"
                  value=${newCred.loginEmail}
                  onInput=${(e) => setNewCred({ ...newCred, loginEmail: e.target.value })}
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Token / Senha de Acesso</label>
                <input
                  type="password"
                  value=${newCred.secret}
                  onInput=${(e) => setNewCred({ ...newCred, secret: e.target.value })}
                  placeholder="Será cifrado localmente"
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Anotações</label>
              <textarea
                rows="2"
                value=${newCred.notes}
                onInput=${(e) => setNewCred({ ...newCred, notes: e.target.value })}
                className="ms-input w-full px-3 py-2 text-sm"
              ></textarea>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick=${() => setCredModalOpen(false)}
                className="px-4 py-2 rounded bg-[#3A444E] text-sm text-[#B5BFC9] cursor-pointer"
              >
                Cancelar
              </button>
              <button type="submit" className="ms-btn-blue px-5 py-2 text-sm cursor-pointer">
                Cifrar e Salvar
              </button>
            </div>
          </form>
        </${Modal}>
      </div>
    `;
  }

  global.MSCampaignManagerModule = CampaignManagerModule;
})(window);
