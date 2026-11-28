import { getState, update, subscribe } from '../store.js';
import { EGP, escapeHtml, uid, monthLabel } from '../format.js';
import { el, modal } from '../ui.js';

export default function bills() {
  const st0 = getState();
  const ym = st0.settings.month;
  const [y,m] = ym.split('-').map(Number);
  const node = el(`<div>
    <div class="section-head"><div><h2>Bills Calendar <span class="muted" style="font-size:.7em">الفواتير</span></h2><p>Month grid with due-date markers. Add, edit, delete, and mark bills paid.</p></div>
      <div class="row"><button class="btn primary" id="addBill">Add bill</button></div>
    </div>
    <div class="grid-2">
      <div class="card"><h3>${escapeHtml(monthLabel(ym))}</h3><div id="calendar"></div></div>
      <div class="stack">
        <div class="card"><h3>Due this week</h3><div id="dueWeek"></div></div>
        <div class="card"><h3>Monthly fixed cost</h3><div id="fixedCost" style="font-size:2rem;font-weight:750;color:var(--gold2)"></div><div class="muted" id="paidSummary" style="margin-top:6px"></div></div>
        <div class="card"><h3>All bills</h3><div id="billList"></div></div>
      </div>
    </div>
  </div>`);

  function openEditor(existing) {
    const s = getState();
    const b = existing || {name:'',amount:0,dueDay:1,envelopeId:s.envelopes[0]?.id||'',paid:false};
    const m = modal(`<h3>${existing?'Edit':'Add'} bill</h3>
      <div class="form-grid">
        <div class="field span-2"><label>Name</label><input id="bName" value="${escapeHtml(b.name)}"></div>
        <div class="field"><label>Amount (EGP)</label><input id="bAmt" type="number" min="0" value="${Number(b.amount||0)}"></div>
        <div class="field"><label>Due day (1-28)</label><input id="bDay" type="number" min="1" max="28" value="${Number(b.dueDay||1)}"></div>
        <div class="field span-2"><label>Envelope</label><select id="bEnv">${s.envelopes.map(e=>`<option value="${e.id}">${escapeHtml(e.name)}</option>`).join('')}</select></div>
        <div class="field"><label>Paid</label><select id="bPaid"><option value="false">Unpaid</option><option value="true">Paid</option></select></div>
      </div>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn primary" id="bSave">Save</button></div>`);
    m.querySelector('#bEnv').value = b.envelopeId;
    m.querySelector('#bPaid').value = String(!!b.paid);
    m.querySelector('#bSave').onclick = () => {
      const name = m.querySelector('#bName').value.trim();
      const amount = Math.max(0, Number(m.querySelector('#bAmt').value||0));
      const dueDay = Math.min(28, Math.max(1, Number(m.querySelector('#bDay').value||1)));
      const envelopeId = m.querySelector('#bEnv').value;
      const paid = m.querySelector('#bPaid').value === 'true';
      if (!name) return;
      update(s=>{
        if (existing) Object.assign(s.bills.find(x=>x.id===existing.id), {name,amount,dueDay,envelopeId,paid});
        else s.bills.push({id:uid(),name,amount,dueDay,envelopeId,paid});
        return s;
      });
      m.remove();
    };
  }

  function render() {
    const s = getState();
    const cal = node.querySelector('#calendar'); cal.innerHTML='';
    const heads = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const grid = el('<div class="calendar"></div>');
    heads.forEach(h=>grid.append(el(`<div class="cal-head">${h}</div>`)));
    const first = new Date(y, m-1, 1).getDay();
    const dim = new Date(y, m, 0).getDate();
    for (let i=0;i<first;i++) grid.append(el('<div class="cal-cell muted-day"></div>'));
    for (let d=1; d<=dim; d++) {
      const cell = el(`<div class="cal-cell"><div class="cal-day">${d}</div></div>`);
      s.bills.filter(b=>Number(b.dueDay)===d).forEach(b=>{
        const chip = el(`<button class="bill-chip ${b.paid?'paid':''}" title="${escapeHtml(b.name)}">${escapeHtml(b.name)}</button>`);
        chip.onclick = () => openEditor(b);
        cell.append(chip);
      });
      grid.append(cell);
    }
    cal.append(grid);

    const dueWeek = node.querySelector('#dueWeek'); dueWeek.innerHTML='';
    const today = new Date();
    const inMonth = today.getFullYear()===y && (today.getMonth()+1)===m;
    const dayNow = inMonth ? today.getDate() : 1;
    const week = s.bills.filter(b=>b.dueDay>=dayNow && b.dueDay<dayNow+7).sort((a,b)=>a.dueDay-b.dueDay);
    if (!week.length) dueWeek.append(el('<div class="muted">No bills due in the next 7 days.</div>'));
    week.forEach(b=>dueWeek.append(el(`<div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06);display:flex;justify-content:space-between"><span>${escapeHtml(b.name)} <span class="muted">day ${b.dueDay}</span></span><strong style="color:var(--gold2)">${EGP(b.amount)}</strong></div>`)));

    const total = s.bills.reduce((a,b)=>a+Number(b.amount||0),0);
    const paid = s.bills.filter(b=>b.paid).reduce((a,b)=>a+Number(b.amount||0),0);
    node.querySelector('#fixedCost').textContent = EGP(total);
    node.querySelector('#paidSummary').textContent = `${EGP(paid)} paid · ${EGP(total-paid)} remaining`;

    const list = node.querySelector('#billList'); list.innerHTML='';
    [...s.bills].sort((a,b)=>a.dueDay-b.dueDay).forEach(b=>{
      const row = el(`<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06);align-items:center">
        <div><div style="font-weight:600">${escapeHtml(b.name)}</div><div class="muted" style="font-size:.76rem">Day ${b.dueDay} · ${EGP(b.amount)}</div></div>
        <div class="row"><button class="btn sm" data-toggle>${b.paid?'Paid':'Mark paid'}</button><button class="btn sm" data-edit>Edit</button><button class="btn sm danger" data-del>×</button></div>
      </div>`);
      row.querySelector('[data-toggle]').onclick = ()=>update(st=>{ st.bills.find(x=>x.id===b.id).paid=!b.paid; return st; });
      row.querySelector('[data-edit]').onclick = ()=>openEditor(b);
      row.querySelector('[data-del]').onclick = ()=>{ if(confirm('Delete bill?')) update(st=>{ st.bills=st.bills.filter(x=>x.id!==b.id); return st; }); };
      list.append(row);
    });
  }

  node.querySelector('#addBill').onclick = () => openEditor(null);
  render();
  subscribe(render);
  return node;
}
