/**
 * Module 5: Criação de Vídeos e Imagens (Visual Blueprint & HTML5 Canvas PNG Exporter).
 * Imports Copy by ID (CPY-), configures Type, Aspect Ratio, Video Duration/Storyboard, and renders Canvas.
 */
(function (global) {
  const html = global.html;
  const Icon = global.Icon;
  const { useState, useEffect, useRef } = global.React;
  const { SectionHeader, Badge } = global.MSUI;
  const { generateId } = global.MSUtils;
  const { ASPECT_DIMS, THEMES, generateVideoScenes, renderCreativeToCanvas } = global.MSMediaCanvas;

  const MEDIA_TYPES = ['Imagem Estática', 'Carrossel', 'Vídeo Curto', 'Motion/GIF'];
  const DURATIONS = [15, 30, 60];

  function MediaEditorModule({ state, setState, context, onNavigate, notify }) {
    const canvasRef = useRef(null);

    const initialCopy =
      state.copies.find((c) => c.id === (context && context.copyId)) || state.copies[0] || null;
    const initialProd = initialCopy
      ? state.products.find((p) => p.id === initialCopy.productId)
      : state.products[0] || null;

    const [copyId, setCopyId] = useState(initialCopy ? initialCopy.id : '');
    const [mediaType, setMediaType] = useState('Imagem Estática');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [durationSec, setDurationSec] = useState(30);
    const [theme, setTheme] = useState('slate');
    const [layout, setLayout] = useState('split');

    const [badgeText, setBadgeText] = useState(initialProd ? `${initialProd.id} • OFERTA` : 'MARKETING STUDIO');
    const [headline, setHeadline] = useState(
      initialCopy && initialCopy.variations[0] ? initialCopy.variations[0].headline : 'CRIE CRIATIVOS DE ALTA CONVERSÃO.'
    );
    const [subtext, setSubtext] = useState(
      initialCopy && initialCopy.variations[0]
        ? initialCopy.variations[0].body.split('\n')[0]
        : 'Layout modular em HTML5 Canvas com exportação direta em PNG.'
    );
    const [offerPill, setOfferPill] = useState(initialCopy ? initialCopy.offerText : 'Condição Especial');
    const [ctaText, setCtaText] = useState(
      initialCopy && initialCopy.variations[0] ? initialCopy.variations[0].cta : 'Saiba Mais'
    );

    const [activeSlide, setActiveSlide] = useState(0);
    const [slides, setSlides] = useState([
      { headline: 'GANCHO PRINCIPAL.', body: 'Chame atenção nos 3 primeiros segundos.' },
      { headline: 'PROVA & BENEFÍCIO.', body: 'Mostre como o produto resolve a dor.' },
      { headline: 'CHAMADA PARA AÇÃO.', body: 'Clique no botão e garanta sua oferta.' },
    ]);

    const selectedCopy = state.copies.find((c) => c.id === copyId) || null;
    const selectedProduct = selectedCopy
      ? state.products.find((p) => p.id === selectedCopy.productId)
      : state.products[0] || null;

    const isVideo = mediaType === 'Vídeo Curto' || mediaType === 'Motion/GIF';
    const isCarousel = mediaType === 'Carrossel';

    const scenes = isVideo
      ? generateVideoScenes(
          durationSec,
          selectedCopy && selectedCopy.variations[0] ? selectedCopy.variations[0].body : subtext,
          selectedProduct
        )
      : [];

    function importCopyById(newCopyId) {
      setCopyId(newCopyId);
      const cp = state.copies.find((c) => c.id === newCopyId);
      if (!cp) return;
      const pr = state.products.find((p) => p.id === cp.productId);
      const v1 = cp.variations && cp.variations[0];
      if (pr) setBadgeText(`${pr.id} • ${pr.category || 'OFERTA'}`);
      if (v1) {
        setHeadline(v1.headline);
        setSubtext(v1.body.split('\n').filter(Boolean)[0] || '');
        setCtaText(v1.cta);
      }
      if (cp.offerText) setOfferPill(cp.offerText);
      if (cp.variations && cp.variations.length >= 3) {
        setSlides(
          cp.variations.map((v, i) => ({
            headline: v.headline,
            body: v.body.split('\n').filter(Boolean)[0] || `Slide ${i + 1}`,
          }))
        );
      }
      notify(`Copy ${cp.id} importada para o canvas.`);
    }

    useEffect(() => {
      if (context && context.copyId && context.copyId !== copyId) {
        importCopyById(context.copyId);
      }
    }, [context]);

    useEffect(() => {
      if (!canvasRef.current) return;
      const slideData = isCarousel && slides[activeSlide] ? slides[activeSlide] : null;
      renderCreativeToCanvas(canvasRef.current, {
        mediaType,
        aspectRatio,
        theme,
        layout,
        badgeText,
        headline: slideData ? slideData.headline : headline,
        subtext: slideData ? slideData.body : subtext,
        offerPill,
        ctaText,
        slideCount: slides.length,
        activeSlide,
      });
    }, [mediaType, aspectRatio, theme, layout, badgeText, headline, subtext, offerPill, ctaText, activeSlide, slides]);

    function handleSaveBlueprint() {
      const bp = {
        id: generateId('MED', state.mediaBlueprints),
        title: `${mediaType} (${aspectRatio}) — ${headline.slice(0, 28)}`,
        copyId: copyId || '',
        productId: selectedProduct ? selectedProduct.id : '',
        mediaType,
        aspectRatio,
        durationSec: isVideo ? durationSec : 0,
        theme,
        layout,
        badgeText,
        headline,
        subtext,
        offerPill,
        ctaText,
        slides,
        scenes,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        mediaBlueprints: [bp, ...prev.mediaBlueprints],
      }));
      notify(`Blueprint ${bp.id} salvo e pronto para vincular em Campanhas!`);
    }

    function handleDownloadPNG() {
      if (!canvasRef.current) return;
      try {
        const dataUrl = canvasRef.current.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `criativo-${aspectRatio.replace(':', 'x')}-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        notify('PNG em alta resolução exportado com sucesso!');
      } catch (err) {
        notify('Erro ao exportar PNG do Canvas.', 'error');
      }
    }

    function loadBlueprint(bp) {
      setCopyId(bp.copyId || '');
      setMediaType(bp.mediaType);
      setAspectRatio(bp.aspectRatio);
      setDurationSec(bp.durationSec || 30);
      setTheme(bp.theme || 'slate');
      setLayout(bp.layout || 'split');
      setBadgeText(bp.badgeText || '');
      setHeadline(bp.headline || '');
      setSubtext(bp.subtext || '');
      setOfferPill(bp.offerPill || '');
      setCtaText(bp.ctaText || '');
      if (Array.isArray(bp.slides) && bp.slides.length) setSlides(bp.slides);
      notify(`Blueprint ${bp.id} carregado no editor.`);
    }

    return html`
      <div className="space-y-6 ms-animate-in">
        <${SectionHeader}
          title="EDITOR VISUAL & STORYBOARD."
          subtitle="Estruture peças estáticas, carrosséis e roteiros de vídeo em HTML5 Canvas nativo. Exporte PNG em alta resolução sem APIs pagas."
          action=${html`
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick=${handleDownloadPNG}
                className="px-4 py-2.5 rounded-full bg-[#46515D] hover:bg-[#525D69] text-sm font-semibold text-white border border-white/15 inline-flex items-center gap-2 cursor-pointer"
              >
                <${Icon} name="download" size=${16} />
                Baixar PNG
              </button>
              <button
                type="button"
                onClick=${handleSaveBlueprint}
                className="ms-btn-pill-white px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <${Icon} name="save" size=${16} />
                Criar & Salvar Blueprint
              </button>
            </div>
          `}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Left Controls -->
          <div className="lg:col-span-5 ms-panel p-5 space-y-4 h-fit">
            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">
                Importar Copy por ID (CPY-)
              </label>
              <select
                value=${copyId}
                onChange=${(e) => importCopyById(e.target.value)}
                className="ms-input w-full px-3 py-2 text-sm"
              >
                <option value="">Personalizado (Manual)</option>
                ${state.copies.map(
                  (c) => html`<option key=${c.id} value=${c.id}>${c.id} — ${c.textType} (${c.productId})</option>`
                )}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Tipo de Criativo</label>
                <select
                  value=${mediaType}
                  onChange=${(e) => {
                    setMediaType(e.target.value);
                    setActiveSlide(0);
                  }}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  ${MEDIA_TYPES.map((t) => html`<option key=${t} value=${t}>${t}</option>`)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Proporção / Tamanho</label>
                <select
                  value=${aspectRatio}
                  onChange=${(e) => setAspectRatio(e.target.value)}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  ${Object.keys(ASPECT_DIMS).map(
                    (k) => html`<option key=${k} value=${k}>${ASPECT_DIMS[k].label}</option>`
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Paleta Visual</label>
                <select
                  value=${theme}
                  onChange=${(e) => setTheme(e.target.value)}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  ${Object.keys(THEMES).map(
                    (k) => html`<option key=${k} value=${k}>${THEMES[k].name}</option>`
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Layout</label>
                <select
                  value=${layout}
                  onChange=${(e) => setLayout(e.target.value)}
                  className="ms-input w-full px-3 py-2 text-sm"
                >
                  <option value="split">Split Wireframe</option>
                  <option value="editorial">Card Editorial</option>
                </select>
              </div>
            </div>

            ${isVideo &&
            html`
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1.5">
                  Duração do Vídeo (Divisão Automática de Cenas)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  ${DURATIONS.map(
                    (d) => html`
                      <button
                        key=${d}
                        type="button"
                        onClick=${() => setDurationSec(d)}
                        className=${`py-2 rounded text-xs font-bold border cursor-pointer ${
                          durationSec === d
                            ? 'bg-[#4F80B0] border-[#8BB3D9] text-white'
                            : 'bg-[#2B333B] border-white/15 text-[#B5BFC9]'
                        }`}
                      >
                        ${d} segundos
                      </button>
                    `
                  )}
                </div>
              </div>
            `}

            ${isCarousel &&
            html`
              <div className="p-3 rounded bg-[#2B333B] border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#8BB3D9]">Slides do Carrossel</span>
                  <div className="flex gap-1">
                    ${slides.map(
                      (_, idx) => html`
                        <button
                          key=${idx}
                          type="button"
                          onClick=${() => setActiveSlide(idx)}
                          className=${`w-6 h-6 rounded text-xs font-bold cursor-pointer ${
                            activeSlide === idx ? 'bg-[#4F80B0] text-white' : 'bg-[#3A444E] text-[#B5BFC9]'
                          }`}
                        >
                          ${idx + 1}
                        </button>
                      `
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  value=${(slides[activeSlide] && slides[activeSlide].headline) || ''}
                  onInput=${(e) => {
                    const val = e.target.value;
                    setSlides((prev) => prev.map((s, i) => (i === activeSlide ? { ...s, headline: val } : s)));
                  }}
                  placeholder="Título do Slide"
                  className="ms-input w-full px-3 py-1.5 text-xs"
                />
                <textarea
                  rows="2"
                  value=${(slides[activeSlide] && slides[activeSlide].body) || ''}
                  onInput=${(e) => {
                    const val = e.target.value;
                    setSlides((prev) => prev.map((s, i) => (i === activeSlide ? { ...s, body: val } : s)));
                  }}
                  placeholder="Texto do Slide"
                  className="ms-input w-full px-3 py-1.5 text-xs"
                ></textarea>
              </div>
            `}

            <div>
              <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Selo Superior (Badge)</label>
              <input
                type="text"
                value=${badgeText}
                onInput=${(e) => setBadgeText(e.target.value)}
                className="ms-input w-full px-3 py-2 text-sm"
              />
            </div>

            ${!isCarousel &&
            html`
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Headline Principal</label>
                <input
                  type="text"
                  value=${headline}
                  onInput=${(e) => setHeadline(e.target.value)}
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Texto de Apoio</label>
                <textarea
                  rows="2"
                  value=${subtext}
                  onInput=${(e) => setSubtext(e.target.value)}
                  className="ms-input w-full px-3 py-2 text-sm"
                ></textarea>
              </div>
            `}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Etiqueta de Oferta</label>
                <input
                  type="text"
                  value=${offerPill}
                  onInput=${(e) => setOfferPill(e.target.value)}
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B5BFC9] mb-1">Texto do Botão CTA</label>
                <input
                  type="text"
                  value=${ctaText}
                  onInput=${(e) => setCtaText(e.target.value)}
                  className="ms-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <!-- Right Canvas Preview + Video Storyboard + Saved Blueprints -->
          <div className="lg:col-span-7 space-y-5">
            <div className="ms-panel p-5 flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <${Badge} variant="blue">Canvas HTML5 Interativo</${Badge}>
                  <span className="text-xs text-[#B5BFC9] ms-tabular">
                    ${ASPECT_DIMS[aspectRatio].width} × ${ASPECT_DIMS[aspectRatio].height} px
                  </span>
                </div>
                <button
                  type="button"
                  onClick=${() => onNavigate('campaigns')}
                  className="text-xs text-[#8BB3D9] hover:text-white font-semibold cursor-pointer"
                >
                  Vincular em Campanha →
                </button>
              </div>

              <div className="w-full flex justify-center bg-[#2B333B] p-4 rounded border border-white/10 overflow-hidden">
                <canvas
                  ref=${canvasRef}
                  className="max-w-full rounded shadow-xl border border-white/10"
                  style=${{
                    maxHeight: aspectRatio === '9:16' ? '520px' : '430px',
                    width: 'auto',
                    height: 'auto',
                  }}
                ></canvas>
              </div>
            </div>

            ${isVideo &&
            html`
              <div className="ms-panel p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#F2F5F8]">
                    Storyboard Automático (${durationSec}s)
                  </h3>
                  <${Badge} variant="ok">${scenes.length} Cenas</${Badge}>
                </div>
                <div className="space-y-2.5">
                  ${scenes.map(
                    (sc, idx) => html`
                      <div key=${idx} className="p-3.5 rounded bg-[#2B333B] border border-white/10 flex gap-3">
                        <span className="ms-step-circle mt-0.5">${idx + 1}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#8BB3D9]">${sc.label}</span>
                            <span className="text-[11px] font-mono text-[#B5BFC9]">${sc.time}</span>
                          </div>
                          <div className="text-xs text-[#F2F5F8] mt-1">${sc.script}</div>
                          <div className="text-[11px] text-[#84909D] mt-1">Direção visual: ${sc.visual}</div>
                        </div>
                      </div>
                    `
                  )}
                </div>
              </div>
            `}

            <!-- Saved Media Blueprints -->
            <div className="ms-panel p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#84909D] mb-3">
                Blueprints Salvos (${state.mediaBlueprints.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${state.mediaBlueprints.map(
                  (bp) => html`
                    <button
                      key=${bp.id}
                      type="button"
                      onClick=${() => loadBlueprint(bp)}
                      className="p-3 rounded bg-[#2B333B] hover:bg-[#46515D] border border-white/10 text-left transition cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-mono font-bold text-[#8BB3D9]">${bp.id}</span>
                        <span className="text-[11px] text-[#B5BFC9]">${bp.aspectRatio}</span>
                      </div>
                      <div className="text-xs font-semibold text-[#F2F5F8] truncate">${bp.title}</div>
                      <div className="text-[11px] text-[#84909D] mt-0.5">
                        ${bp.mediaType} ${bp.copyId ? `• ${bp.copyId}` : ''}
                      </div>
                    </button>
                  `
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  global.MSMediaEditorModule = MediaEditorModule;
})(window);
