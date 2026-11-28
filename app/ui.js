import { EGP, escapeHtml } from './format.js';

export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
export const mount = (node, selector) => node.querySelector(selector);

export function animateCount(node, to, formatter=EGP, duration=900) {
  const start = performance.now();
  const from = 0;
  const target = Number(to || 0);
  function tick(now) {
    const p = Math.min(1, (now - start) / duration);
    const e = 1 - Math.pow(1 - p, 3);
    const val = p >= 1 ? target : from + (target - from) * e;
    node.textContent = formatter(val);
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

export function statCard(label, value, delta='', cls='') {
  const n = el(`<div class="card kpi"><div class="label">${escapeHtml(label)}</div><div class="value">—</div><div class="delta ${cls}">${delta}</div></div>`);
  animateCount(n.querySelector('.value'), Number(value||0));
  return n;
}

export function sectionHead(title, sub, action='') {
  return el(`<div class="section-head"><div><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</div>${action?`<div class="row">${action}</div>`:''}</div>`);
}

export function modal(contentHtml) {
  const back = el(`<div class="modal-back open"><div class="modal">${contentHtml}</div></div>`);
  back.addEventListener('click', e=>{ if(e.target===back) back.remove(); });
  back.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>back.remove()));
  document.body.appendChild(back);
  return back;
}
