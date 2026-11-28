export const EGP = (n, compact=false) => {
  const v = Number(n || 0);
  const abs = Math.abs(v);
  const opts = compact && abs >= 1000 ? { maximumFractionDigits: 1, notation: 'compact' } : { maximumFractionDigits: 0 };
  const num = new Intl.NumberFormat('en-EG', opts).format(abs);
  return (v < 0 ? '-' : '') + 'EGP ' + num;
};
export const pct = (n, d=1) => `${Number(n||0).toFixed(d)}%`;
export const fmtDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' });
};
export const monthLabel = (ym) => {
  const [y,m] = ym.split('-').map(Number);
  return new Date(y, m-1, 1).toLocaleDateString('en-GB', { month:'long', year:'numeric' });
};
export const uid = () => Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-4);
export const clamp = (n,a,b)=>Math.max(a,Math.min(b,n));
export const escapeHtml = (s='') => String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
