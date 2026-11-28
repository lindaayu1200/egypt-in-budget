import { getState, update, spentByEnvelope } from '../store.js';
import { EGP, escapeHtml, uid } from '../format.js';
import { el, modal } from '../ui.js';

export default function envelopes() {
  const st = getState();
  const byEnv = spentByEnvelope(st, st.settings.month);
  const node = el(`<div>
    <div class="section-head"><div><h2>Envelopes <span class="muted" style="font-size:.7em">الأظرف</span></h2><p>14 envelopes across needs, wants, and savings. Allocate, edit, and track in EGP.</p></div>
      <div class="row"><button class="btn" id="autoSplit">Auto-split 50/30/20</button><button class="btn primary" id="addEnv">Add envelope</button></div>
    </div>
    <div class="card"><div id="envList"></div></div>
  </div>`);

  function renderList() {
    const s = getState();
    const be = spentByEnvelope(s, s.settings.month);
    const list = node.querySelector('#envList'); list.innerHTML='';
    s.envelopes.forEach(e=>{
      const spent = be[e.id]||0;
      const rem = e.budget - spent;
      const pct = e.budget?Math.min(100, spent/e.budget*100):0;
      const over = spent > e.budget;
      const row = el(`<div class="envelope-item">
        <div>
          <div class="env-name">${escapeHtml(e.name)}</div>
          <div class="env-meta"><span class="tag ${e.group==='Needs'?'need':e.group==='Wants'?'want':'save'}">${e.group}</span> · Budget ${EGP(e.budget)}</div>
        </div>
        <div><div class="bar ${over?'over':''}"><i style="width:${pct}%"></i></div><div class="muted" style="font-size:.75rem;margin-top:6px">${EGP(spent)} spent</div></div>
        <div class="env-nums"><strong style="color:${over?'#ff9ca5':'var(--gold2)'}">${EGP(rem)}</strong>remaining
          <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn sm" data-edit>Edit</button><button class="btn sm danger" data-del>Delete</button></div>
        </div>
      </div>`);
      row.querySelector('[data-edit]').onclick = () => openEditor(e);
      row.querySelector('[data-del]').onclick = () => { if(confirm('Delete envelope "'+e.name+'"?')) update(st=>{ st.envelopes=st.envelopes.filter(x=>x.id!==e.id); st.transactions=st.transactions.filter(t=>t.envelopeId!==e.id); return st; }); renderList(); };
      list.append(row);
    });
  }

  function openEditor(existing) {
    const e = existing || {name:'',group:'Needs',budget:0,color:'#d4a24e'};
    const m = modal(`<h3>${existing?'Edit':'Add'} envelope</h3>
      <div class="form-grid">
        <div class="field span-2"><label>Name</label><input id="eName" value="${escapeHtml(e.name)}"></div>
        <div class="field"><label>Group</label><select id="eGroup"><option>Needs</option><option>Wants</option><option>Savings</option></select></div>
        <div class="field"><label>Monthly budget (EGP)</label><input id="eBudget" type="number" min="0" value="${Number(e.budget||0)}"></div>
      </div>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn primary" id="eSave">Save</button></div>`);
    m.querySelector('#eGroup').value = e.group;
    m.querySelector('#eSave').onclick = () => {
      const name = m.querySelector('#eName').value.trim();
      const group = m.querySelector('#eGroup').value;
      const budget = Math.max(0, Number(m.querySelector('#eBudget').value||0));
      if (!name) return;
      update(s=>{
        if (existing) { Object.assign(s.envelopes.find(x=>x.id===existing.id), {name,group,budget}); }
        else s.envelopes.push({id:uid(), name, group, budget, color:'#d4a24e'});
        return s;
      });
      m.remove(); renderList();
    };
  }

  node.querySelector('#addEnv').onclick = () => openEditor(null);
  node.querySelector('#autoSplit').onclick = () => {
    const s = getState();
    const income = Number(s.income || 48000);
    const targets = {Needs:income*0.5, Wants:income*0.3, Savings:income*0.2};
    const groups = ['Needs','Wants','Savings'];
    update(st=>{
      groups.forEach(g=>{
        const items = st.envelopes.filter(e=>e.group===g);
        const cur = items.reduce((a,e)=>a+Number(e.budget||0),0) || 1;
        items.forEach(e=>{ e.budget = Math.round(targets[g] * (Number(e.budget||0)/cur)); });
        // fix rounding diff
        const diff = Math.round(targets[g]) - items.reduce((a,e)=>a+e.budget,0);
        if (items[0]) items[0].budget += diff;
      });
      return st;
    });
    renderList();
  };

  renderList();
  return node;
}
