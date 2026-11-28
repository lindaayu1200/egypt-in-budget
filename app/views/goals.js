import { getState, update, subscribe } from '../store.js';
import { EGP, escapeHtml, uid } from '../format.js';
import { el, modal } from '../ui.js';

function ring(pct, color='#d4a24e') {
  const r=70, c=2*Math.PI*r;
  const off = c*(1-Math.max(0,Math.min(1,pct)));
  return `<div class="ring-wrap"><svg width="160" height="160" viewBox="0 0 160 160">
    <circle cx="80" cy="80" r="${r}" stroke="rgba(255,255,255,.08)" stroke-width="12" fill="none"></circle>
    <circle cx="80" cy="80" r="${r}" stroke="${color}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" style="transition:stroke-dashoffset 1s ease"></circle>
  </svg><div class="ring-label">${Math.round(pct*100)}%</div></div>`;
}

export default function goals() {
  const node = el(`<div>
    <div class="section-head"><div><h2>Savings Goals <span class="muted" style="font-size:.7em">الأهداف</span></h2><p>Track targets, contribute, and see projected completion dates from current pace.</p></div>
      <div class="row"><button class="btn primary" id="addGoal">Add goal</button></div>
    </div>
    <div class="ring-grid" id="goalGrid"></div>
  </div>`);

  function openEditor(existing) {
    const g = existing || {name:'',target:10000,saved:0,monthly:1000,color:'#d4a24e'};
    const m = modal(`<h3>${existing?'Edit':'Add'} goal</h3>
      <div class="form-grid">
        <div class="field span-2"><label>Name</label><input id="gName" value="${escapeHtml(g.name)}"></div>
        <div class="field"><label>Target (EGP)</label><input id="gTarget" type="number" min="0" value="${g.target}"></div>
        <div class="field"><label>Saved so far (EGP)</label><input id="gSaved" type="number" min="0" value="${g.saved}"></div>
        <div class="field"><label>Monthly contribution (EGP)</label><input id="gMonthly" type="number" min="0" value="${g.monthly}"></div>
      </div>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn primary" id="gSave">Save</button></div>`);
    m.querySelector('#gSave').onclick=()=>{
      const name=m.querySelector('#gName').value.trim(); if(!name) return;
      const target=Math.max(0,Number(m.querySelector('#gTarget').value||0));
      const saved=Math.max(0,Number(m.querySelector('#gSaved').value||0));
      const monthly=Math.max(0,Number(m.querySelector('#gMonthly').value||0));
      update(s=>{ if(existing) Object.assign(s.goals.find(x=>x.id===existing.id),{name,target,saved,monthly}); else s.goals.push({id:uid(),name,target,saved,monthly,color:'#d4a24e'}); return s; });
      m.remove();
    };
  }

  function projectDate(g) {
    const rem = Math.max(0, g.target - g.saved);
    if (rem === 0) return 'Completed';
    if (!(g.monthly>0)) return 'No monthly pace set';
    const months = Math.ceil(rem / g.monthly);
    const d = new Date(); d.setMonth(d.getMonth()+months);
    return d.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  }

  function render() {
    const s = getState();
    const grid = node.querySelector('#goalGrid'); grid.innerHTML='';
    s.goals.forEach(g=>{
      const pct = g.target ? Math.min(1, g.saved/g.target) : 0;
      const card = el(`<div class="card ring-card">
        ${ring(pct, g.color||'#d4a24e')}
        <h3 style="margin-bottom:6px">${escapeHtml(g.name)}</h3>
        <div class="muted" style="font-size:.85rem">${EGP(g.saved)} / ${EGP(g.target)}</div>
        <div style="margin:10px 0;font-size:.82rem;color:#d7e0ec">Projected: <strong style="color:var(--gold2)">${projectDate(g)}</strong></div>
        <div class="row" style="justify-content:center">
          <input type="number" min="0" value="${g.monthly}" data-monthly style="width:130px" title="Monthly contribution">
          <button class="btn sm" data-contrib>+ Add EGP</button>
        </div>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn sm" data-edit>Edit</button><button class="btn sm danger" data-del>Delete</button></div>
      </div>`);
      const circle = card.querySelectorAll('circle')[1];
      const c = 2*Math.PI*70; requestAnimationFrame(()=>{ circle.style.strokeDashoffset = c*(1-pct); });
      card.querySelector('[data-contrib]').onclick = () => {
        const add = Number(prompt('Amount to contribute (EGP):', String(g.monthly||0))||0);
        if (add>0) update(s=>{ s.goals.find(x=>x.id===g.id).saved += add; return s; });
      };
      card.querySelector('[data-monthly]').onchange = (e) => update(s=>{ s.goals.find(x=>x.id===g.id).monthly = Math.max(0,Number(e.target.value||0)); return s; });
      card.querySelector('[data-edit]').onclick = ()=>openEditor(g);
      card.querySelector('[data-del]').onclick = ()=>{ if(confirm('Delete goal?')) update(s=>{ s.goals=s.goals.filter(x=>x.id!==g.id); return s; }); };
      grid.append(card);
    });
  }

  node.querySelector('#addGoal').onclick=()=>openEditor(null);
  render(); subscribe(render);
  return node;
}
