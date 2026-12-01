/**
 * Shared UI Components matching the Slate Wireframe Design System.
 */
(function (global) {
  const html = global.html;
  const Icon = global.Icon;
  const { useState, useRef } = global.React;

  function Badge({ variant = 'default', children, className = '' }) {
    const styles = {
      default: 'bg-[#46515D] text-[#F2F5F8] border-white/15',
      blue: 'bg-[#4F80B0]/25 text-[#8BB3D9] border-[#4F80B0]/50',
      ok: 'bg-[#4EA87A]/18 text-[#7CD4A6] border-[#4EA87A]/40',
      warn: 'bg-[#D9A441]/18 text-[#F0C975] border-[#D9A441]/40',
      err: 'bg-[#D45D5D]/20 text-[#F29191] border-[#D45D5D]/45',
      muted: 'bg-[#2B333B] text-[#B5BFC9] border-white/10',
    };
    return html`
      <span
        className=${`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
          styles[variant] || styles.default
        } ${className}`}
      >
        ${children}
      </span>
    `;
  }

  function SectionHeader({ title, subtitle, action }) {
    return html`
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-white/10 mb-6">
        <div>
          <h1 className="ms-display-title text-2xl sm:text-3xl tracking-tight">${title}</h1>
          ${subtitle && html`<p className="text-sm text-[#B5BFC9] mt-1.5 max-w-2xl">${subtitle}</p>`}
        </div>
        ${action && html`<div className="flex items-center gap-2.5 shrink-0">${action}</div>`}
      </div>
    `;
  }

  function DonutChart({ segments }) {
    // segments: [{ label, value, color }]
    const total = segments.reduce((acc, s) => acc + Math.max(0, s.value), 0) || 1;
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offsetAcc = 0;

    return html`
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative w-40 h-40 shrink-0">
          <svg viewBox="0 0 150 150" className="w-full h-full -rotate-90">
            <circle cx="75" cy="75" r=${radius} fill="none" stroke="#2B333B" strokeWidth="22" />
            ${segments.map((seg, i) => {
              const frac = Math.max(0, seg.value) / total;
              const dash = frac * circumference;
              const dashOffset = -offsetAcc;
              offsetAcc += dash;
              if (seg.value <= 0) return null;
              return html`
                <circle
                  key=${i}
                  cx="75"
                  cy="75"
                  r=${radius}
                  fill="none"
                  stroke=${seg.color}
                  strokeWidth="22"
                  strokeDasharray=${`${dash} ${circumference}`}
                  strokeDashoffset=${dashOffset}
                />
              `;
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="ms-tabular text-2xl font-extrabold text-[#F2F5F8]">${total}</span>
            <span className="text-[10px] uppercase tracking-wider text-[#B5BFC9]">Total</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-3 w-full">
          ${segments.map((seg, i) => {
            const pct = Math.round((Math.max(0, seg.value) / total) * 100);
            return html`
              <div key=${i} className="flex items-start gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                  style=${{ backgroundColor: seg.color }}
                ></span>
                <div>
                  <div className="ms-tabular text-base font-bold text-[#F2F5F8]">${pct}%</div>
                  <div className="text-xs text-[#B5BFC9] leading-tight">${seg.label} (${seg.value})</div>
                </div>
              </div>
            `;
          })}
        </div>
      </div>
    `;
  }

  function Modal({ open, title, onClose, children, maxWidth = 'max-w-xl' }) {
    if (!open) return null;
    return html`
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[2px]"
        onClick=${onClose}
      >
        <div
          className=${`ms-panel-elevated w-full ${maxWidth} max-h-[90vh] flex flex-col shadow-2xl ms-animate-in`}
          onClick=${(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
            <h3 className="text-base font-bold uppercase tracking-wide text-[#F2F5F8]">${title}</h3>
            <button
              type="button"
              onClick=${onClose}
              className="p-1.5 rounded text-[#B5BFC9] hover:text-white hover:bg-white/10 transition"
            >
              <${Icon} name="x" size=${18} />
            </button>
          </div>
          <div className="p-5 overflow-y-auto">${children}</div>
        </div>
      </div>
    `;
  }

  function LoginScreen({ onLogin, onResetDemo }) {
    const [name, setName] = useState('Diretor de Growth');
    const [agency, setAgency] = useState('Marketing Studio OS');
    const [role, setRole] = useState('Estrategista & Gestor');

    function handleSubmit(e) {
      e.preventDefault();
      if (!name.trim()) return;
      onLogin({
        name: name.trim(),
        agency: agency.trim() || 'Agência Autónoma',
        role: role.trim() || 'Operador Local',
        loggedAt: new Date().toISOString(),
      });
    }

    return html`
      <div className="min-h-screen bg-[#2B333B] ms-grid-bg flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 border border-white/15 rounded-md overflow-hidden shadow-2xl">
          <!-- Left Hero Panel (Wireframe Aesthetic) -->
          <div className="lg:col-span-7 bg-[#323B44] p-8 sm:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4F80B0]/20 border border-[#4F80B0]/50 text-[#8BB3D9] text-xs font-semibold mb-8">
                <${Icon} name="shield-check" size=${14} />
                100% OFFLINE-FIRST • ZERO TOKENS DE API
              </div>

              <h1 className="ms-display-title text-4xl sm:text-5xl text-[#F2F5F8] mb-5">
                MARKETING
                <br />
                STUDIO OS.
              </h1>
              <p className="text-sm sm:text-base text-[#B5BFC9] leading-relaxed max-w-md mb-8">
                Agência de Marketing Autónoma ponta a ponta. Gerencie catálogo, CRM preditivo,
                geração combinatória de copy, editor visual Canvas, campanhas e auditoria jurídica
                diretamente no navegador.
              </p>

              <button
                type="button"
                onClick=${() =>
                  onLogin({
                    name: 'Diretor de Growth (Local)',
                    agency: 'Marketing Studio OS',
                    role: 'Modo Demonstração',
                    loggedAt: new Date().toISOString(),
                  })
                }
                className="ms-btn-pill-white px-7 py-3 text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                Entrar no Estúdio Demo
                <${Icon} name="arrow-right" size=${16} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-10 mt-10 border-t border-white/10">
              <div>
                <div className="ms-tabular text-xl font-bold text-[#F2F5F8]">7 Módulos</div>
                <div className="text-xs text-[#84909D]">Conectados via ID</div>
              </div>
              <div>
                <div className="ms-tabular text-xl font-bold text-[#8BB3D9]">R$ 0,00</div>
                <div className="text-xs text-[#84909D]">Custo de API IA</div>
              </div>
              <div>
                <div className="ms-tabular text-xl font-bold text-[#7CD4A6]">4 Leis</div>
                <div className="text-xs text-[#84909D]">LGPD, ECA, Stalking, Ads</div>
              </div>
            </div>
          </div>

          <!-- Right Local Login Card (Inspired by Reference Contact/Feedback Block) -->
          <div className="lg:col-span-5 bg-[#3A444E] p-8 sm:p-10 flex flex-col justify-center">
            <div className="bg-[#46515D] border border-white/15 rounded-md p-6">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-lg font-bold text-[#F2F5F8]">Acesso Local</h2>
                <${Icon} name="lock" size=${18} className="text-[#8BB3D9]" />
              </div>
              <p className="text-xs text-[#B5BFC9] mb-5">
                Perfil armazenado apenas no seu navegador (<code className="text-[#8BB3D9]">localStorage</code>).
              </p>

              <form onSubmit=${handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#B5BFC9] mb-1.5">
                    Nome do Operador
                  </label>
                  <input
                    type="text"
                    required
                    value=${name}
                    onInput=${(e) => setName(e.target.value)}
                    placeholder="Ex: Ana Paula Silva"
                    className="ms-input-light w-full px-3.5 py-2.5 text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#B5BFC9] mb-1.5">
                    Nome da Agência / Empresa
                  </label>
                  <input
                    type="text"
                    value=${agency}
                    onInput=${(e) => setAgency(e.target.value)}
                    placeholder="Ex: Studio Performance"
                    className="ms-input-light w-full px-3.5 py-2.5 text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#B5BFC9] mb-1.5">
                    Cargo / Perfil
                  </label>
                  <input
                    type="text"
                    value=${role}
                    onInput=${(e) => setRole(e.target.value)}
                    placeholder="Ex: Head de Marketing"
                    className="ms-input-light w-full px-3.5 py-2.5 text-sm font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="ms-btn-blue w-full py-2.5 text-sm flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <${Icon} name="log-in" size=${16} />
                  Acessar Painel Operacional
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#B5BFC9]">
                <span>Banco local pré-populado</span>
                <button
                  type="button"
                  onClick=${onResetDemo}
                  className="text-[#8BB3D9] hover:text-white underline cursor-pointer"
                >
                  Restaurar dados demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function Sidebar({ activeTab, setActiveTab, state, onExport, onImport, onLogout, mobileOpen, setMobileOpen }) {
    const fileInputRef = useRef(null);

    const pendingAudits = state.campaigns.filter((c) => {
      const a = state.audits.find((au) => au.campaignId === c.id);
      return !a || a.verdict !== 'FAVORÁVEL' || !a.accepted;
    }).length;

    const navItems = [
      { id: 'dashboard', label: 'Home (Dashboard)', icon: 'layout-dashboard', count: null },
      { id: 'catalog', label: 'Catálogo', icon: 'package', count: state.products.length },
      { id: 'crm', label: 'CRM & Preditivo', icon: 'users', count: state.leads.length },
      { id: 'copy', label: 'Copy & Ideias', icon: 'file-text', count: state.copies.length },
      { id: 'media', label: 'Editor de Mídia', icon: 'clapperboard', count: state.mediaBlueprints.length },
      { id: 'campaigns', label: 'Gestor de Campanhas', icon: 'megaphone', count: state.campaigns.length },
      {
        id: 'auditor',
        label: 'Auditor Jurídico',
        icon: 'shield-alert',
        count: pendingAudits,
        alert: pendingAudits > 0,
      },
    ];

    function handleFileChange(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        onImport(reader.result);
      };
      reader.readAsText(file);
      e.target.value = '';
    }

    const sidebarContent = html`
      <div className="flex flex-col h-full bg-[#2B333B] border-r border-white/10 w-64 shrink-0">
        <!-- Brand Header -->
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <div className="ms-display-title text-base tracking-tight text-white">STUDIO OS.</div>
            <div className="text-[11px] text-[#8BB3D9] font-medium mt-0.5 truncate max-w-[170px]">
              ${(state.user && state.user.agency) || 'Agência Autónoma'}
            </div>
          </div>
          <button
            type="button"
            onClick=${() => setMobileOpen(false)}
            className="lg:hidden p-1 text-[#B5BFC9] hover:text-white"
          >
            <${Icon} name="x" size=${18} />
          </button>
        </div>

        <!-- Navigation -->
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#84909D]">
            Fluxo de Produção
          </div>
          ${navItems.map((item) => {
            const active = activeTab === item.id;
            return html`
              <button
                key=${item.id}
                type="button"
                onClick=${() => {
                  setActiveTab(item.id);
                  setMobileOpen(false);
                }}
                className=${`w-full flex items-center justify-between px-3 py-2.5 rounded text-left text-sm transition cursor-pointer ${
                  active
                    ? 'bg-[#4F80B0] text-white font-semibold shadow-sm'
                    : 'text-[#B5BFC9] hover:bg-[#3A444E] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <${Icon} name=${item.icon} size=${17} />
                  <span className="truncate">${item.label}</span>
                </span>
                ${item.count !== null &&
                html`
                  <span
                    className=${`ms-tabular text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                      active
                        ? 'bg-white/20 text-white'
                        : item.alert
                        ? 'bg-[#D9A441]/25 text-[#F0C975]'
                        : 'bg-[#3A444E] text-[#B5BFC9]'
                    }`}
                  >
                    ${item.count}
                  </span>
                `}
              </button>
            `;
          })}
        </nav>

        <!-- Backup & Profile Footer -->
        <div className="p-3 border-t border-white/10 space-y-2.5 bg-[#262D35]">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick=${onExport}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded bg-[#3A444E] hover:bg-[#46515D] text-xs font-medium text-[#F2F5F8] border border-white/10 cursor-pointer"
              title="Exportar backup completo em JSON"
            >
              <${Icon} name="download" size=${14} />
              Exportar
            </button>
            <button
              type="button"
              onClick=${() => fileInputRef.current && fileInputRef.current.click()}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded bg-[#3A444E] hover:bg-[#46515D] text-xs font-medium text-[#F2F5F8] border border-white/10 cursor-pointer"
              title="Importar backup JSON"
            >
              <${Icon} name="upload" size=${14} />
              Importar
            </button>
            <input
              ref=${fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange=${handleFileChange}
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#F2F5F8] truncate">
                ${(state.user && state.user.name) || 'Operador'}
              </div>
              <div className="text-[11px] text-[#84909D] truncate">
                ${(state.user && state.user.role) || 'Sessão Local'}
              </div>
            </div>
            <button
              type="button"
              onClick=${onLogout}
              className="p-1.5 rounded text-[#B5BFC9] hover:text-white hover:bg-white/10 cursor-pointer"
              title="Sair da sessão local"
            >
              <${Icon} name="log-out" size=${16} />
            </button>
          </div>
        </div>
      </div>
    `;

    return html`
      <!-- Desktop fixed sidebar -->
      <aside className="hidden lg:block h-screen sticky top-0">${sidebarContent}</aside>

      <!-- Mobile drawer -->
      ${mobileOpen &&
      html`
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick=${() => setMobileOpen(false)}></div>
          <div className="relative z-10 h-full">${sidebarContent}</div>
        </div>
      `}
    `;
  }

  function ToastContainer({ toasts, onDismiss }) {
    if (!toasts || toasts.length === 0) return null;
    return html`
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        ${toasts.map((t) => {
          const border =
            t.type === 'error'
              ? 'border-[#D45D5D]/60 bg-[#3A2E33]'
              : t.type === 'warn'
              ? 'border-[#D9A441]/60 bg-[#3E392E]'
              : 'border-[#4EA87A]/60 bg-[#2E3C37]';
          return html`
            <div
              key=${t.id}
              className=${`pointer-events-auto flex items-start justify-between gap-3 p-3.5 rounded border shadow-xl text-sm text-[#F2F5F8] ms-animate-in ${border}`}
            >
              <div className="flex items-start gap-2.5">
                <${Icon}
                  name=${t.type === 'error' ? 'alert-octagon' : t.type === 'warn' ? 'alert-triangle' : 'check-circle-2'}
                  size=${17}
                  className="mt-0.5"
                />
                <span>${t.message}</span>
              </div>
              <button
                type="button"
                onClick=${() => onDismiss(t.id)}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <${Icon} name="x" size=${15} />
              </button>
            </div>
          `;
        })}
      </div>
    `;
  }

  global.MSUI = {
    Badge,
    SectionHeader,
    DonutChart,
    Modal,
    LoginScreen,
    Sidebar,
    ToastContainer,
  };
})(window);
