/**
 * Root Application Shell for Marketing Studio OS.
 * Manages localStorage persistence, cross-module navigation with ID context, JSON backup, and toasts.
 */
(function (global) {
  const html = global.html;
  const Icon = global.Icon;
  const { useState, useEffect, useCallback } = global.React;
  const { loadState, saveState, resetState, exportBackupJSON, parseBackupJSON } = global.MSStorage;
  const { LoginScreen, Sidebar, ToastContainer } = global.MSUI;

  const DashboardModule = global.MSDashboardModule;
  const CatalogModule = global.MSCatalogModule;
  const CRMModule = global.MSCrmModule;
  const CopyStudioModule = global.MSCopyStudioModule;
  const MediaEditorModule = global.MSMediaEditorModule;
  const CampaignManagerModule = global.MSCampaignManagerModule;
  const AuditorModule = global.MSAuditorModule;

  function App() {
    const [state, setState] = useState(() => loadState());
    const [activeTab, setActiveTab] = useState('dashboard');
    const [navContext, setNavContext] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
      saveState(state);
    }, [state]);

    const notify = useCallback((message, type = 'ok') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    }, []);

    function handleNavigate(tab, ctx = null) {
      setNavContext(ctx);
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function handleLogin(user) {
      setState((prev) => ({ ...prev, user }));
      setActiveTab('dashboard');
      notify(`Bem-vindo, ${user.name}!`);
    }

    function handleLogout() {
      setState((prev) => ({ ...prev, user: null }));
    }

    function handleResetDemo() {
      const fresh = resetState();
      setState(fresh);
      notify('Dados de demonstração restaurados no navegador.');
    }

    function handleExport() {
      exportBackupJSON(state);
      notify('Backup JSON exportado.');
    }

    function handleImport(jsonText) {
      try {
        const imported = parseBackupJSON(jsonText);
        setState((prev) => ({
          ...imported,
          user: imported.user || prev.user,
        }));
        notify('Backup JSON importado e restaurado com sucesso!');
      } catch (err) {
        notify(err.message || 'Falha ao importar backup JSON.', 'error');
      }
    }

    if (!state.user) {
      return html`
        <div>
          <${LoginScreen} onLogin=${handleLogin} onResetDemo=${handleResetDemo} />
          <${ToastContainer}
            toasts=${toasts}
            onDismiss=${(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
          />
        </div>
      `;
    }

    let content = null;
    if (activeTab === 'dashboard') {
      content = html`<${DashboardModule} state=${state} onNavigate=${handleNavigate} />`;
    } else if (activeTab === 'catalog') {
      content = html`<${CatalogModule} state=${state} setState=${setState} onNavigate=${handleNavigate} notify=${notify} />`;
    } else if (activeTab === 'crm') {
      content = html`<${CRMModule} state=${state} setState=${setState} onNavigate=${handleNavigate} notify=${notify} />`;
    } else if (activeTab === 'copy') {
      content = html`<${CopyStudioModule} state=${state} setState=${setState} context=${navContext} onNavigate=${handleNavigate} notify=${notify} />`;
    } else if (activeTab === 'media') {
      content = html`<${MediaEditorModule} state=${state} setState=${setState} context=${navContext} onNavigate=${handleNavigate} notify=${notify} />`;
    } else if (activeTab === 'campaigns') {
      content = html`<${CampaignManagerModule} state=${state} setState=${setState} onNavigate=${handleNavigate} notify=${notify} />`;
    } else if (activeTab === 'auditor') {
      content = html`<${AuditorModule} state=${state} setState=${setState} context=${navContext} onNavigate=${handleNavigate} notify=${notify} />`;
    }

    return html`
      <div className="min-h-screen flex bg-[#2B333B] text-[#F2F5F8]">
        <${Sidebar}
          activeTab=${activeTab}
          setActiveTab=${(t) => handleNavigate(t, null)}
          state=${state}
          onExport=${handleExport}
          onImport=${handleImport}
          onLogout=${handleLogout}
          mobileOpen=${mobileOpen}
          setMobileOpen=${setMobileOpen}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <!-- Mobile Top Bar -->
          <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#323B44] border-b border-white/10 sticky top-0 z-30">
            <button
              type="button"
              onClick=${() => setMobileOpen(true)}
              className="p-2 rounded bg-[#3A444E] text-white"
              aria-label="Abrir menu"
            >
              <${Icon} name="menu" size=${18} />
            </button>
            <span className="ms-display-title text-sm">MARKETING STUDIO OS.</span>
            <button
              type="button"
              onClick=${handleExport}
              className="p-2 rounded bg-[#3A444E] text-[#8BB3D9]"
              title="Exportar JSON"
            >
              <${Icon} name="download" size=${16} />
            </button>
          </header>

          <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">${content}</main>
        </div>

        <${ToastContainer}
          toasts=${toasts}
          onDismiss=${(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </div>
    `;
  }

  const rootEl = document.getElementById('root');
  const root = global.ReactDOM.createRoot(rootEl);
  root.render(html`<${App} />`);
})(window);
