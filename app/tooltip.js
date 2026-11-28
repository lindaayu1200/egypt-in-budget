let tip;
function ensure() {
  if (tip) return tip;
  tip = document.createElement('div');
  tip.className = 'chart-tooltip';
  document.body.appendChild(tip);
  return tip;
}
export function showTip(x, y, html) {
  const t = ensure();
  t.innerHTML = html;
  t.style.opacity = '1';
  const pad = 12;
  const r = t.getBoundingClientRect();
  let left = x + pad, top = y + pad;
  if (left + 220 > window.innerWidth) left = x - 220;
  if (top + 100 > window.innerHeight) top = y - 100;
  t.style.transform = `translate(${Math.max(8,left)}px,${Math.max(8,top)}px)`;
}
export function hideTip() { if (tip) tip.style.opacity = '0'; }
