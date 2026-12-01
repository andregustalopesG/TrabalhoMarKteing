/**
 * Module 2: Catálogo de Produtos e Serviços.
 * Shares unique PRD-XXXX ID across CRM, Copy Studio, Media Editor, and Campaigns.
 */
(function (global) {
  const html = global.html;
  const Icon = global.Icon;
  const { useState } = global.React;
  const { SectionHeader, Badge, Modal } = global.MSUI;
  const { generateId, formatBRL } = global.MSUtils;

  const EMPTY_FORM = {
    name: '',
    category: 'Infoproduto / Mentoria',
    price: '',
    targetAudience: '',
    description: '',
    benefitsText: '',
    objectionsText: '',
  };

  function CatalogModule({ state, setState, onNavigate, notify }) {
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);

    const filtered = state.products.filter((p) => {
      const q = search.toLowerCase().trim();
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.targetAudience || '').toLowerCase().includes(q)
      );
    });

    function openCreate() {
      setEditingId(null);
      setForm(EMPTY_FORM);
      setModalOpen(true);
    }

    function openEdit(prod) {
      setEditingId(prod.id);
      setForm({
        name: prod.name,
        category: prod.category || 'Serviço / Consultoria',
        price: String(prod.price || 0),
        targetAudience: prod.targetAudience || '',
        description: prod.description || '',
        benefitsText: (prod.benefits || []).join('\n'),
        objectionsText: (prod.objections || []).join('\n'),
      });
      setModalOpen(true);
    }

    function handleSave(e) {
      e.preventDefault();
      if (!form.name.trim()) return;

      const parseLines = (txt) =>
        String(txt || '')
          .split(/\n|;/)
          .map((s) => s.trim())
          .filter(Boolean);

      const payload = {
        id: editingId || generateId('PRD', state.products),
        name: form.name.trim(),
        category: form.category.trim() || 'Produto Digital',
        price: Number(form.price) || 0,
        targetAudience: form.targetAudience.trim(),
        description: form.description.trim(),
        benefits: parseLines(form.benefitsText),
        objections: parseLines(form.objectionsText),
        createdAt: editingId
          ? (state.products.find((p) => p.id === editingId) || {}).createdAt || new Date().toISOString()
          : new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        products: editingId
          ? prev.products.map((p) => (p.id === editingId ? payload : p))
          : [payload, ...prev.products],
      }));

      setModalOpen(false);
      notify(editingId ? `Produto ${payload.id} atualizado.` : `Produto ${payload.id} cadastrado no catálogo.`);
    }

    function handleDelete(id) {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
      }));
      notify(`Produto ${id} removido.`, 'warn');
    }

    return html`
      <div className="space-y-6 ms-animate-in">
        <${SectionHeader}
          title="CATÁLOGO DE PRODUTOS E SERVIÇOS."
          subtitle="Cadastre ofertas com ID único compartilhado. Benefícios, preço e objeções alimentam CRM, Copy e Campanhas automaticamente."
          action=${html`
            <button
              type="button"
              onClick=${openCreate}
              className="ms-btn-pill-white px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <${Icon} name="plus" size=${16} />
              Novo Produto
            </button>
          `}
        />

        <!-- Search & Summary -->
        <div className="ms-panel p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <${Icon} name="search" size=${16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#84909D]" />
            <input
              type="text"
              value=${search}
              onInput=${(e) => setSearch(e.target.value)}
              placeholder="Buscar por ID (PRD-1001), nome, categoria ou público..."
              className="ms-input w-full pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <div className="text-xs text-[#B5BFC9] ms-tabular">
            Exibindo <strong className="text-white">${filtered.length}</strong> de ${state.products.length} ofertas
          </div>
        </div>

        <!-- Product Grid -->
        ${filtered.length === 0
          ? html`
              <div className="ms-panel p-10 text-center text-sm text-[#B5BFC9]">
                Nenhum produto encontrado. Clique em "Novo Produto" para iniciar.
              </div>
            `
          : html`
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                ${filtered.map((prod) => {
                  const linkedLeads = state.leads.filter((l) => l.productId === prod.id).length;
                  const linkedCopies = state.copies.filter((c) => c.productId === prod.id).length;
                  return html`
                    <div key=${prod.id} className="ms-panel p-5 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap mb-1.5">
                              <${Badge} variant="blue">${prod.id}</${Badge}>
                              <${Badge} variant="muted">${prod.category}</${Badge}>
                            </div>
                            <h3 className="text-lg font-bold text-[#F2F5F8]">${prod.name}</h3>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="ms-tabular text-lg font-extrabold text-[#8BB3D9]">
                              ${formatBRL(prod.price)}
                            </div>
                            <div className="text-[11px] text-[#84909D]">Valor base</div>
                          </div>
                        </div>

                        <p className="text-xs text-[#B5BFC9] mt-2 leading-relaxed">${prod.description}</p>

                        <div className="mt-3 p-3 rounded bg-[#2B333B]/70 border border-white/10">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#84909D] mb-1">
                            Público-alvo
                          </div>
                          <div className="text-xs text-[#F2F5F8]">${prod.targetAudience || 'Não especificado'}</div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                          <div className="p-3 rounded bg-[#46515D]/50 border border-white/10">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7CD4A6] mb-1.5">
                              Principais Benefícios
                            </div>
                            <ul className="space-y-1 text-xs text-[#F2F5F8]">
                              ${(prod.benefits || []).map(
                                (b, idx) => html`
                                  <li key=${idx} className="flex items-start gap-1.5">
                                    <${Icon} name="check" size=${13} className="text-[#7CD4A6] mt-0.5" />
                                    <span>${b}</span>
                                  </li>
                                `
                              )}
                            </ul>
                          </div>

                          <div className="p-3 rounded bg-[#46515D]/50 border border-white/10">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F0C975] mb-1.5">
                              Objeções Mapeadas
                            </div>
                            <ul className="space-y-1 text-xs text-[#B5BFC9]">
                              ${(prod.objections || []).map(
                                (o, idx) => html`
                                  <li key=${idx} className="flex items-start gap-1.5">
                                    <${Icon} name="alert-circle" size=${13} className="text-[#F0C975] mt-0.5" />
                                    <span>${o}</span>
                                  </li>
                                `
                              )}
                            </ul>
                          </div>
                        </div>
                      </div>

                      <!-- Footer actions & cross-module links -->
                      <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3 text-xs text-[#B5BFC9]">
                          <span>${linkedLeads} lead(s) CRM</span>
                          <span>•</span>
                          <span>${linkedCopies} copy(s)</span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick=${() => onNavigate('copy', { productId: prod.id })}
                            className="ms-btn-blue px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <${Icon} name="sparkles" size=${13} />
                            Gerar Copy
                          </button>
                          <button
                            type="button"
                            onClick=${() => openEdit(prod)}
                            className="px-2.5 py-1.5 rounded bg-[#46515D] hover:bg-[#525D69] text-xs text-white border border-white/10 cursor-pointer"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick=${() => handleDelete(prod.id)}
                            className="p-1.5 rounded bg-[#D45D5D]/15 hover:bg-[#D45D5D]/30 text-[#F29191] border border-[#D45D5D]/30 cursor-pointer"
                            title="Remover produto"
                          >
                            <${Icon} name="trash-2" size=${14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  `;
                })}
              </div>
            `}

        <${Modal}
          open=${modalOpen}
          title=${editingId ? `Editar Produto (${editingId})` : 'Novo Produto / Serviço'}
          onClose=${() => setModalOpen(false)}
          maxWidth="max-w-2xl"
        >
          <form onSubmit=${handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Nome do Produto *</label>
                <input
                  type="text"
                  required
                  value=${form.name}
                  onInput=${(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ex: Mentoria Growth B2B"
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Categoria</label>
                <input
                  type="text"
                  value=${form.category}
                  onInput=${(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Ex: SaaS, E-commerce, Consultoria"
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Preço (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value=${form.price}
                  onInput=${(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="497.00"
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Público-alvo</label>
                <input
                  type="text"
                  value=${form.targetAudience}
                  onInput=${(e) => setForm({ ...form, targetAudience: e.target.value })}
                  placeholder="Ex: Gestores comerciais de PMEs"
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Descrição da Oferta</label>
              <textarea
                rows="2"
                value=${form.description}
                onInput=${(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Resumo da proposta de valor e entregáveis..."
                className="ms-input w-full px-3 py-2 text-sm"
              ></textarea>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">
                  Principais Benefícios (1 por linha)
                </label>
                <textarea
                  rows="4"
                  value=${form.benefitsText}
                  onInput=${(e) => setForm({ ...form, benefitsText: e.target.value })}
                  placeholder="Implementação em 14 dias&#10;Suporte dedicado&#10;Relatório de ROI"
                  className="ms-input w-full px-3 py-2 text-sm"
                ></textarea>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">
                  Objeções Comuns (1 por linha)
                </label>
                <textarea
                  rows="4"
                  value=${form.objectionsText}
                  onInput=${(e) => setForm({ ...form, objectionsText: e.target.value })}
                  placeholder="Falta de tempo&#10;Medo de integração complexa"
                  className="ms-input w-full px-3 py-2 text-sm"
                ></textarea>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick=${() => setModalOpen(false)}
                className="px-4 py-2 rounded bg-[#3A444E] hover:bg-[#525D69] text-sm text-[#B5BFC9] cursor-pointer"
              >
                Cancelar
              </button>
              <button type="submit" className="ms-btn-blue px-5 py-2 text-sm cursor-pointer">
                Salvar Produto
              </button>
            </div>
          </form>
        </${Modal}>
      </div>
    `;
  }

  global.MSCatalogModule = CatalogModule;
})(window);
