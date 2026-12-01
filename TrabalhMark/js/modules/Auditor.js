/**
 * Module 7: Auditor (Compliance e Segurança Jurídica Automática).
 * Scans against LGPD, ECA Digital, Lei do Stalking, and Platform Guidelines.
 * Issues FAVORÁVEL / DESFAVORÁVEL verdict + Responsibility Acceptance log.
 */
(function (global) {
  const html = global.html;
  const Icon = global.Icon;
  const { useState, useEffect } = global.React;
  const { SectionHeader, Badge } = global.MSUI;
  const { generateId, formatDateBR } = global.MSUtils;
  const { runComplianceAudit } = global.MSAuditEngine;

  function AuditorModule({ state, setState, context, onNavigate, notify }) {
    const initialCampId =
      (context && context.campaignId) || (state.campaigns[0] && state.campaigns[0].id) || '';
    const [campaignId, setCampaignId] = useState(initialCampId);
    const [copyId, setCopyId] = useState((context && context.copyId) || '');
    const [customText, setCustomText] = useState('');
    const [ackChecked, setAckChecked] = useState(false);

    useEffect(() => {
      if (context && context.campaignId) {
        setCampaignId(context.campaignId);
        const c = state.campaigns.find((x) => x.id === context.campaignId);
        if (c && c.copyId) setCopyId(c.copyId);
      } else if (context && context.copyId) {
        setCopyId(context.copyId);
      }
    }, [context]);

    const selectedCampaign = state.campaigns.find((c) => c.id === campaignId) || null;
    const effectiveCopyId = copyId || (selectedCampaign && selectedCampaign.copyId) || '';
    const selectedCopy = state.copies.find((c) => c.id === effectiveCopyId) || null;

    const latestAudit =
      state.audits.find((a) => (campaignId ? a.campaignId === campaignId : a.copyId === effectiveCopyId)) ||
      state.audits[0] ||
      null;

    useEffect(() => {
      setAckChecked(false);
    }, [campaignId, copyId]);

    function handleRunAudit() {
      const scan = runComplianceAudit({
        text: customText,
        campaign: selectedCampaign,
        copy: selectedCopy,
      });

      const record = {
        id: generateId('AUD', state.audits),
        campaignId: selectedCampaign ? selectedCampaign.id : '',
        copyId: selectedCopy ? selectedCopy.id : '',
        verdict: scan.verdict,
        score: scan.score,
        accepted: false,
        acceptedBy: '',
        acceptedAt: '',
        justification: scan.justification,
        findings: scan.findings,
        passedChecks: scan.passedChecks,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        audits: [record, ...prev.audits.filter((a) => !record.campaignId || a.campaignId !== record.campaignId)],
      }));

      setAckChecked(false);
      notify(
        `Varredura concluída (${record.id}): Parecer ${record.verdict}`,
        record.verdict === 'FAVORÁVEL' ? 'ok' : 'error'
      );
    }

    function handleAutoSanitizeDemoCopy() {
      // Convenience button so users can also clean risky phrases in an existing copy or test safe vs unsafe
      if (!selectedCopy) return;
      const sanitizedVariations = (selectedCopy.variations || []).map((v) => ({
        ...v,
        headline: v.headline
          .replace(/garantido\s*100%/gi, 'com eficácia comprovada')
          .replace(/antes\s+e\s+depois\s+chocante/gi, 'rotina consistente')
          .replace(/resultado\s+milagroso/gi, 'cuidado diário'),
        body: v.body
          .replace(/garantimos\s+cura\s+definitiva/gi, 'auxiliamos na uniformização e hidratação')
          .replace(/100%\s*garantido\s*em\s*48h/gi, 'com uso contínuo recomendado')
          .replace(/último\s+aviso\s+de\s+hoje/gi, 'condição válida nesta semana')
          .replace(/compre\s+já\s+antes\s+que\s+você\s+perca!?/gi, 'aproveite a condição enquanto houver estoque.'),
      }));

      const updatedCampFreq =
        selectedCampaign && selectedCampaign.weeklyFrequency > 5 ? 4 : selectedCampaign && selectedCampaign.weeklyFrequency;

      setState((prev) => ({
        ...prev,
        copies: prev.copies.map((c) => (c.id === selectedCopy.id ? { ...c, variations: sanitizedVariations } : c)),
        campaigns: selectedCampaign
          ? prev.campaigns.map((cm) =>
              cm.id === selectedCampaign.id ? { ...cm, weeklyFrequency: updatedCampFreq } : cm
            )
          : prev.campaigns,
      }));
      notify('Copy e frequência ajustadas para conformidade. Execute a varredura novamente!');
    }

    function handleAcceptAudit() {
      if (!latestAudit || latestAudit.verdict !== 'FAVORÁVEL' || !ackChecked) return;
      const signer = (state.user && state.user.name) || 'Operador Local';
      const now = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        audits: prev.audits.map((a) =>
          a.id === latestAudit.id ? { ...a, accepted: true, acceptedBy: signer, acceptedAt: now } : a
        ),
      }));

      notify(`Termo de responsabilidade assinado por ${signer}. Campanha liberada para ativação!`);
    }

    return html`
      <div className="space-y-6 ms-animate-in">
        <${SectionHeader}
          title="AUDITOR DE COMPLIANCE & SEGURANÇA JURÍDICA."
          subtitle="Varredura local automática contra LGPD, ECA Digital, Lei do Stalking e Diretrizes de Plataformas. Campanhas só são liberadas após parecer FAVORÁVEL + aceite formal."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Left: Target Selection & Scan Runner -->
          <div className="lg:col-span-5 ms-panel p-6 space-y-4 h-fit">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#F2F5F8] border-b border-white/10 pb-3">
              Alvo da Varredura
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Campanha (CMP-)</label>
              <select
                value=${campaignId}
                onChange=${(e) => {
                  const id = e.target.value;
                  setCampaignId(id);
                  const cm = state.campaigns.find((c) => c.id === id);
                  if (cm && cm.copyId) setCopyId(cm.copyId);
                }}
                className="ms-input w-full px-3 py-2 text-sm"
              >
                <option value="">Auditoria Avulsa (Apenas Copy/Texto)</option>
                ${state.campaigns.map(
                  (c) => html`<option key=${c.id} value=${c.id}>${c.id} — ${c.name} (${c.status})</option>`
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Copy Vinculada (CPY-)</label>
              <select
                value=${effectiveCopyId}
                onChange=${(e) => setCopyId(e.target.value)}
                className="ms-input w-full px-3 py-2 text-sm"
              >
                <option value="">Nenhuma copy selecionada</option>
                ${state.copies.map(
                  (c) => html`<option key=${c.id} value=${c.id}>${c.id} — ${c.textType} (${c.productId})</option>`
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">
                Texto Adicional para Teste (Opcional)
              </label>
              <textarea
                rows="3"
                value=${customText}
                onInput=${(e) => setCustomText(e.target.value)}
                placeholder="Cole um trecho extra para testar regras de LGPD, ECA ou promessas proibidas..."
                className="ms-input w-full px-3 py-2 text-sm"
              ></textarea>
            </div>

            ${selectedCampaign &&
            html`
              <div className="p-3 rounded bg-[#2B333B] border border-white/10 text-xs space-y-1">
                <div className="text-[#84909D] uppercase font-bold text-[10px]">Parâmetros da Campanha</div>
                <div>Frequência semanal: <strong className="text-white">${selectedCampaign.weeklyFrequency}x/sem</strong></div>
                <div className="truncate">Público: <span className="text-[#B5BFC9]">${selectedCampaign.audience}</span></div>
              </div>
            `}

            <button
              type="button"
              onClick=${handleRunAudit}
              className="ms-btn-pill-white w-full py-2.5 text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <${Icon} name="scan-search" size=${16} />
              Executar Varredura Jurídica
            </button>

            <div className="pt-2 border-t border-white/10">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#84909D] mb-2">
                4 Pilares Analisados Localmente
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-[#B5BFC9]">
                <div className="p-2 rounded bg-[#2B333B]/70 border border-white/10">1. LGPD (Consentimento)</div>
                <div className="p-2 rounded bg-[#2B333B]/70 border border-white/10">2. ECA Digital (Menores)</div>
                <div className="p-2 rounded bg-[#2B333B]/70 border border-white/10">3. Lei do Stalking</div>
                <div className="p-2 rounded bg-[#2B333B]/70 border border-white/10">4. Diretrizes de Ads</div>
              </div>
            </div>
          </div>

          <!-- Right: Technical Verdict, Findings & Responsibility Log -->
          <div className="lg:col-span-7 space-y-5">
            ${!latestAudit
              ? html`
                  <div className="ms-panel p-10 text-center text-sm text-[#B5BFC9]">
                    Selecione uma campanha ou copy e clique em "Executar Varredura Jurídica".
                  </div>
                `
              : html`
                  <!-- Technical Verdict Banner -->
                  <div
                    className=${`p-6 rounded-md border ${
                      latestAudit.verdict === 'FAVORÁVEL'
                        ? 'bg-[#4EA87A]/12 border-[#4EA87A]/50'
                        : 'bg-[#D45D5D]/14 border-[#D45D5D]/55'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-mono text-[#B5BFC9]">${latestAudit.id}</span>
                          ${latestAudit.campaignId && html`<${Badge} variant="default">${latestAudit.campaignId}</${Badge}>`}
                        </div>
                        <div className="flex items-center gap-2.5">
                          <${Icon}
                            name=${latestAudit.verdict === 'FAVORÁVEL' ? 'shield-check' : 'shield-x'}
                            size=${26}
                            className=${latestAudit.verdict === 'FAVORÁVEL' ? 'text-[#7CD4A6]' : 'text-[#F29191]'}
                          />
                          <h2
                            className=${`text-2xl font-extrabold tracking-tight ${
                              latestAudit.verdict === 'FAVORÁVEL' ? 'text-[#7CD4A6]' : 'text-[#F29191]'
                            }`}
                          >
                            PARECER: ${latestAudit.verdict}
                          </h2>
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <div className="ms-tabular text-3xl font-extrabold text-white">${latestAudit.score}/100</div>
                        <div className="text-[11px] uppercase tracking-wider text-[#B5BFC9]">Índice de Segurança</div>
                      </div>
                    </div>

                    <p className="text-sm text-[#F2F5F8] mt-4 leading-relaxed">${latestAudit.justification}</p>

                    ${latestAudit.verdict === 'DESFAVORÁVEL' && selectedCopy &&
                    html`
                      <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-[#F29191]">
                          Corrija a copy ou ajuste automaticamente termos restritos e frequência:
                        </span>
                        <button
                          type="button"
                          onClick=${handleAutoSanitizeDemoCopy}
                          className="px-4 py-2 rounded bg-[#46515D] hover:bg-[#525D69] text-xs font-bold text-white border border-white/20 cursor-pointer"
                        >
                          Adequar Copy & Frequência Automaticamente
                        </button>
                      </div>
                    `}
                  </div>

                  <!-- Findings List -->
                  ${latestAudit.findings &&
                  latestAudit.findings.length > 0 &&
                  html`
                    <div className="ms-panel p-5 space-y-3">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-[#F2F5F8]">
                        Não-Conformidades & Alertas (${latestAudit.findings.length})
                      </h3>
                      ${latestAudit.findings.map(
                        (f, idx) => html`
                          <div
                            key=${idx}
                            className="p-4 rounded bg-[#2B333B] border border-white/10 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-2">
                                <${Badge} variant=${f.severity === 'CRÍTICO' ? 'err' : 'warn'}>${f.severity}</${Badge}>
                                <span className="text-xs font-bold text-[#8BB3D9]">${f.pillar}</span>
                              </div>
                              <span className="text-xs font-semibold text-white">${f.rule}</span>
                            </div>
                            <div className="text-xs text-[#F29191] font-mono bg-black/25 px-2.5 py-1.5 rounded">
                              Trecho detectado: ${f.excerpt}
                            </div>
                            <div className="text-xs text-[#B5BFC9]">
                              <strong>Recomendação:</strong> ${f.recommendation}
                            </div>
                          </div>
                        `
                      )}
                    </div>
                  `}

                  <!-- Passed Checks -->
                  <div className="ms-panel p-5 space-y-2.5">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-[#F2F5F8]">
                      Verificações Aprovadas
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      ${(latestAudit.passedChecks || []).map(
                        (chk, idx) => html`
                          <div
                            key=${idx}
                            className="p-3 rounded bg-[#2B333B]/70 border border-white/10 flex items-start gap-2 text-xs"
                          >
                            <${Icon} name="check-circle-2" size=${15} className="text-[#7CD4A6] mt-0.5" />
                            <div>
                              <div className="font-bold text-white">${chk.pillar}</div>
                              <div className="text-[#B5BFC9]">${chk.label}</div>
                            </div>
                          </div>
                        `
                      )}
                    </div>
                  </div>

                  <!-- Acceptance & Approval Log -->
                  <div className="ms-panel p-5 space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-[#F2F5F8]">
                      Termo de Responsabilidade & Aceite de Publicação
                    </h3>

                    ${latestAudit.accepted
                      ? html`
                          <div className="p-4 rounded bg-[#4EA87A]/15 border border-[#4EA87A]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="text-xs text-[#F2F5F8] space-y-1">
                              <div className="font-bold text-[#7CD4A6]">Aceite registrado e campanha liberada</div>
                              <div>Responsável: <strong>${latestAudit.acceptedBy}</strong></div>
                              <div className="text-[#B5BFC9]">Data/Hora: ${formatDateBR(latestAudit.acceptedAt)}</div>
                            </div>
                            <button
                              type="button"
                              onClick=${() => onNavigate('campaigns')}
                              className="ms-btn-blue px-4 py-2 text-xs shrink-0 cursor-pointer"
                            >
                              Ir p/ Gestor de Campanhas →
                            </button>
                          </div>
                        `
                      : html`
                          <div className="space-y-3">
                            <label className="flex items-start gap-3 p-3.5 rounded bg-[#2B333B] border border-white/15 cursor-pointer">
                              <input
                                type="checkbox"
                                disabled=${latestAudit.verdict !== 'FAVORÁVEL'}
                                checked=${ackChecked}
                                onChange=${(e) => setAckChecked(e.target.checked)}
                                className="mt-0.5 w-4 h-4 accent-[#4F80B0]"
                              />
                              <span className="text-xs text-[#B5BFC9] leading-relaxed">
                                Declaro ciência do parecer técnico local, assumo a revisão final dos materiais e
                                confirmo conformidade com LGPD, ECA Digital, Lei do Stalking e diretrizes da
                                plataforma de veiculação.
                              </span>
                            </label>
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-[11px] text-[#84909D]">
                                ${latestAudit.verdict !== 'FAVORÁVEL'
                                  ? 'O aceite só é habilitado quando o parecer estiver FAVORÁVEL.'
                                  : 'Marque a caixa acima para registrar o log de aprovação.'}
                              </span>
                              <button
                                type="button"
                                disabled=${latestAudit.verdict !== 'FAVORÁVEL' || !ackChecked}
                                onClick=${handleAcceptAudit}
                                className="ms-btn-blue px-4 py-2 text-xs cursor-pointer"
                              >
                                Assinar Aceite & Liberar Campanha
                              </button>
                            </div>
                          </div>
                        `}
                  </div>
                `}
          </div>
        </div>
      </div>
    `;
  }

  global.MSAuditorModule = AuditorModule;
})(window);
