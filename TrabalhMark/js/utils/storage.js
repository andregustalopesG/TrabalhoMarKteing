/**
 * Offline-first localStorage persistence + JSON backup export/import.
 */
(function (global) {
  const STORAGE_KEY = 'marketing_studio_os_v1';

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = global.MSSeed.buildSeedData();
        saveState(seed);
        return seed;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.campaigns)) {
        const seed = global.MSSeed.buildSeedData();
        saveState(seed);
        return seed;
      }
      return parsed;
    } catch {
      return global.MSSeed.buildSeedData();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Erro ao salvar no localStorage:', err);
    }
  }

  function resetState() {
    const seed = global.MSSeed.buildSeedData();
    saveState(seed);
    return seed;
  }

  function exportBackupJSON(state) {
    const payload = {
      app: 'Marketing Studio OS',
      exportedAt: new Date().toISOString(),
      data: state,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `marketing-studio-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function parseBackupJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    const data = parsed && parsed.data ? parsed.data : parsed;
    const requiredArrays = ['products', 'leads', 'copies', 'mediaBlueprints', 'campaigns', 'credentials', 'audits'];
    for (const key of requiredArrays) {
      if (!Array.isArray(data[key])) {
        throw new Error(`Arquivo inválido: lista "${key}" ausente.`);
      }
    }
    return data;
  }

  global.MSStorage = {
    STORAGE_KEY,
    loadState,
    saveState,
    resetState,
    exportBackupJSON,
    parseBackupJSON,
  };
})(window);
