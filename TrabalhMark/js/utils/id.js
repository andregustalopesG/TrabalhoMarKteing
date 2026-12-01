/**
 * ID generators and formatting helpers shared across all Marketing Studio OS modules.
 */
(function (global) {
  function generateId(prefix, existingList) {
    const existingIds = new Set((existingList || []).map((item) => item.id));
    let num = 1000 + Math.floor(Math.random() * 8999);
    let candidate = `${prefix}-${num}`;
    while (existingIds.has(candidate)) {
      num = 1000 + Math.floor(Math.random() * 8999);
      candidate = `${prefix}-${num}`;
    }
    return candidate;
  }

  function formatBRL(value) {
    const num = Number(value) || 0;
    return num.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
    });
  }

  function formatCompact(value) {
    const num = Number(value) || 0;
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return String(num);
  }

  function formatDateBR(isoStr) {
    if (!isoStr) return '—';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoStr;
    }
  }

  global.MSUtils = {
    generateId,
    formatBRL,
    formatCompact,
    formatDateBR,
  };
})(window);
