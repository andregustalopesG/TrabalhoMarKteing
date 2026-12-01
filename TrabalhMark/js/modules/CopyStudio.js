/**
 * Module 4: Copy / Story / Ideias de Anúncios (Connected to Catalog & CRM via ID).
 * Generates 3 variations (AIDA, PAS, BAB) + External Technical Prompt locally.
 */
(function (global) {
  const html = global.html;
  const Icon = global.Icon;
  const { useState, useEffect } = global.React;
  const { SectionHeader, Badge } = global.MSUI;
  const { generateId, formatBRL, formatDateBR } = global.MSUtils;
  const { generateCopies, TRIGGERS, TEXT_TYPES, OBJECTIVES } = global.MSCopyEngine;

  function CopyStudioModule({ state, setState, context, onNavigate, notify }) {
    const defaultProd = (context && context.productId) || (state.products[0] && state.products[0].id) || '';
    const [productId, setProductId] = useState(defaultProd);
    const [leadId, setLeadId] = useState((context && context.leadId) || '');
    const [textType, setTextType] = useState((context && context.textType) || TEXT_TYPES[3]);
    const [objective, setObjective] = useState((context && context.objective) || OBJECTIVES[2]);
    const [triggers, setTriggers] = useState(['Autoridade', 'Prova Social']);
    const [offerText, setOfferText] = useState('');
    const [selectedCopyId, setSelectedCopyId] = useState((state.copies[0] && state.copies[0].id) || '');

    const selectedProduct = state.products.find((p) => p.id === productId) || state.products[0] || null;
    const selectedLead = state.leads.find((l) => l.id === leadId) || null;

    useEffect(() => {
      if (context && context.productId) setProductId(context.productId);
      if (context && context.leadId) setLeadId(context.leadId);
      if (context && context.objective) setObjective(context.objective);
      if (context && context.textType) setTextType(context.textType);
    }, [context]);

    useEffect(() => {
      if (selectedProduct) {
        setOfferText(`${formatBRL(selectedProduct.price)} — Condição Especial`);
      }
    }, [productId]);

    function toggleTrigger(t) {
      setTriggers((prev) => (prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]));
    }

    function handleGenerate(e) {
      e.preventDefault();
      if (!selectedProduct) {
        notify('Cadastre ao menos um produto no Catálogo primeiro.', 'error');
        return;
      }

      const result = generateCopies({
        product: selectedProduct,
        lead: selectedLead,
        textType,
        objective,
        triggers,
        offerText,
      });

      const newCopy = {
        id: generateId('CPY', state.copies),
        productId: selectedProduct.id,
        leadId: selectedLead ? selectedLead.id : '',
        textType,
        objective,
        triggers: [...triggers],
        offerText,
        variations: result.variations,
        externalPrompt: result.externalPrompt,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        copies: [newCopy, ...prev.copies],
      }));
      setSelectedCopyId(newCopy.id);
      notify(`Copy ${newCopy.id} criada com 3 variações (AIDA, PAS, BAB)!`);
    }

    function copyToClipboard(text, label) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          () => notify(`${label} copiado para a área de transferência.`),
          () => notify('Não foi possível copiar automaticamente.', 'warn')
        );
      } else {
        notify('Área de transferência indisponível neste navegador.', 'warn');
      }
    }

    const activeCopy = state.copies.find((c) => c.id === selectedCopyId) || state.copies[0] || null;

    return html`
      <div className="space-y-6 ms-animate-in">
        <${SectionHeader}
          title="COPY, STORY & IDEIAS DE ANÚNCIOS."
          subtitle="Motor combinatório local (AIDA, PAS, BAB) conectado ao Catálogo e CRM por ID. Gera 3 variações persuasivas e um prompt técnico estruturado."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Left: Smart Form -->
          <form onSubmit=${handleGenerate} className="lg:col-span-5 ms-panel p-6 space-y-4 h-fit">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#F2F5F8]">
                Configuração da Peça
              </h2>
              <${Badge} variant="blue">Zero API Externa</${Badge}>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">
                Produto do Catálogo (ID)
              </label>
              <select
                value=${productId}
                onChange=${(e) => setProductId(e.target.value)}
                className="ms-input w-full px-3 py-2 text-sm"
              >
                ${state.products.map(
                  (p) => html`<option key=${p.id} value=${p.id}>${p.id} — ${p.name}</option>`
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">
                Lead do CRM (Opcional — Personaliza Contexto)
              </label>
              <select
                value=${leadId}
                onChange=${(e) => setLeadId(e.target.value)}
                className="ms-input w-full px-3 py-2 text-sm"
              >
                <option value="">Público Geral do Produto</option>
                ${state.leads.map(
                  (l) => html`<option key=${l.id} value=${l.id}>${l.id} — ${l.name} (${l.stage})</option>`
                )}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Tipo de Texto</label>
                <select
                  value=${textType}
                  onChange=${(e) => setTextType(e.target.value)}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  ${TEXT_TYPES.map((t) => html`<option key=${t} value=${t}>${t}</option>`)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Objetivo do Anúncio</label>
                <select
                  value=${objective}
                  onChange=${(e) => setObjective(e.target.value)}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  ${OBJECTIVES.map((o) => html`<option key=${o} value=${o}>${o}</option>`)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1.5">
                Gatilhos Mentais (Seleção Múltipla)
              </label>
              <div className="flex flex-wrap gap-2">
                ${TRIGGERS.map((tr) => {
                  const active = triggers.includes(tr);
                  return html`
                    <button
                      key=${tr}
                      type="button"
                      onClick=${() => toggleTrigger(tr)}
                      className=${`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? 'bg-[#4F80B0] border-[#8BB3D9] text-white'
                          : 'bg-[#2B333B] border-white/15 text-[#B5BFC9] hover:text-white'
                      }`}
                    >
                      ${tr}
                    </button>
                  `;
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">
                Preço / Oferta (Puxado do Catálogo ou Editável)
              </label>
              <input
                type="text"
                value=${offerText}
                onInput=${(e) => setOfferText(e.target.value)}
                placeholder="Ex: R$ 297,00 + 7 dias de teste"
                className="ms-input w-full px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="ms-btn-pill-white w-full py-2.5 text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <${Icon} name="sparkles" size=${16} />
              Criar 3 Variações + Prompt
            </button>
          </form>

          <!-- Right: Generated Variations & History -->
          <div className="lg:col-span-7 space-y-5">
            <!-- History Selector -->
            <div className="ms-panel p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#84909D] mb-2.5">
                Histórico Salvo (${state.copies.length})
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                ${state.copies.map((c) => {
                  const active = activeCopy && activeCopy.id === c.id;
                  return html`
                    <button
                      key=${c.id}
                      type="button"
                      onClick=${() => setSelectedCopyId(c.id)}
                      className=${`px-3 py-2 rounded border text-left shrink-0 transition cursor-pointer ${
                        active
                          ? 'bg-[#4F80B0] border-[#8BB3D9] text-white'
                          : 'bg-[#2B333B] border-white/10 text-[#B5BFC9] hover:bg-[#46515D]'
                      }`}
                    >
                      <div className="text-xs font-mono font-bold">${c.id}</div>
                      <div className="text-[11px] opacity-90 truncate max-w-[160px]">
                        ${c.textType} • ${c.productId}
                      </div>
                    </button>
                  `;
                })}
              </div>
            </div>

            ${activeCopy &&
            html`
              <div className="ms-panel p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <${Badge} variant="blue">${activeCopy.id}</${Badge}>
                      <${Badge} variant="default">${activeCopy.productId}</${Badge}>
                      ${activeCopy.leadId && html`<${Badge} variant="ok">${activeCopy.leadId}</${Badge}>`}
                    </div>
                    <h3 className="text-base font-bold text-[#F2F5F8]">
                      ${activeCopy.textType} — ${activeCopy.objective}
                    </h3>
                    <div className="text-[11px] text-[#84909D] mt-0.5">
                      Gerado em ${formatDateBR(activeCopy.createdAt)} • Gatilhos: ${(activeCopy.triggers || []).join(', ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick=${() => onNavigate('media', { copyId: activeCopy.id })}
                      className="ms-btn-blue px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <${Icon} name="clapperboard" size=${14} />
                      Enviar p/ Mídia
                    </button>
                    <button
                      type="button"
                      onClick=${() => onNavigate('auditor', { copyId: activeCopy.id })}
                      className="px-3.5 py-2 rounded bg-[#46515D] hover:bg-[#525D69] text-xs font-semibold text-white border border-white/15 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <${Icon} name="shield-check" size=${14} />
                      Auditar Copy
                    </button>
                  </div>
                </div>

                <!-- 3 Variations -->
                <div className="space-y-4">
                  ${(activeCopy.variations || []).map(
                    (v, idx) => html`
                      <div key=${idx} className="p-4 rounded bg-[#2B333B] border border-white/10 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#8BB3D9]">
                            Variação ${idx + 1} • ${v.framework}
                          </span>
                          <button
                            type="button"
                            onClick=${() =>
                              copyToClipboard(`${v.headline}\n\n${v.body}\n\nCTA: ${v.cta}`, `Variação ${idx + 1}`)
                            }
                            className="px-2.5 py-1 rounded bg-[#3A444E] hover:bg-[#46515D] text-[11px] text-[#F2F5F8] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <${Icon} name="copy" size=${12} />
                            Copiar
                          </button>
                        </div>
                        <div className="text-sm font-bold text-white">${v.headline}</div>
                        <pre className="text-xs text-[#B5BFC9] whitespace-pre-wrap font-sans leading-relaxed">
${v.body}</pre>
                        <div className="pt-2 border-t border-white/10 text-xs text-[#7CD4A6] font-semibold">
                          CTA sugerido: ${v.cta}
                        </div>
                      </div>
                    `
                  )}
                </div>

                <!-- External Technical Prompt -->
                <div className="p-4 rounded bg-[#46515D]/70 border border-white/15 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#F2F5F8]">
                      Prompt Técnico Estruturado (Opcional p/ Uso Externo)
                    </span>
                    <button
                      type="button"
                      onClick=${() => copyToClipboard(activeCopy.externalPrompt, 'Prompt técnico')}
                      className="px-2.5 py-1 rounded bg-[#2B333B] hover:bg-[#3A444E] text-[11px] text-[#8BB3D9] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <${Icon} name="copy" size=${12} />
                      Copiar Prompt
                    </button>
                  </div>
                  <pre className="text-xs text-[#B5BFC9] whitespace-pre-wrap font-mono leading-relaxed">
${activeCopy.externalPrompt}</pre>
                </div>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  global.MSCopyStudioModule = CopyStudioModule;
})(window);
