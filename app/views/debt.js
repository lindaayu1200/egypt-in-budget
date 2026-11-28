import { getState, update, subscribe } from '../store.js';
import { EGP, escapeHtml, uid } from '../format.js';
import { el, modal } from '../ui.js';
import { lineChart } from '../charts.js';

function simulate(debts, extra, strategy) {
  // debts: {id,name,balance,rate,minPayment}
  let items = debts.map(d=>({...d, balance:Number(d.balance), rate:Number(d.rate), minPayment:Number(d.minPayment)})).filter(d=>d.balance>0);
  const order = (a,b)=> strategy==='snowball' ? (a.balance-b.balance || b.rate-a.rate) : (b.rate-a.rate || a.balance-b.balance);
  items.sort(order);
  let months=0, totalInterest=0;
  const schedule=[{month:0,balance:items.reduce((s,d)=>s+d.balance,0)}];
  const maxMonths=360;
  while (items.some(d=>d.balance>0.01) && months<maxMonths) {
    months++;
    let paymentPool = extra;
    for (const d of items) {
      if (d.balance<=0) continue;
      const interest = d.balance * (d.rate/100/12);
      totalInterest += interest;
      d.balance += interest;
      const min = Math.min(d.minPayment, d.balance);
      d.balance -= min;
    }
    // extra to target
    for (const d of items.sort(order)) {
      if (d.balance<=0) continue;
      if (paymentPool<=0) break;
      const pay = Math.min(paymentPool, d.balance);
      d.balance -= pay; paymentPool -= pay;
    }
    // snowball freed minimums: add mins of paid-off debts as extra next rounds naturally? simplified: extra stays constant + freed mins added to pool
    // Better: compute freed mins
    // Recompute with freed mins in loop by carrying extra; easier: track baseline.
    schedule.push({month:months, balance:Math.max(0,items.reduce((s,d)=>s+d.balance,0))});
    // add freed minimums to extra for subsequent months
    // (approximate by recalculating extra each month outside; simpler approach below)
  }
  return {months, totalInterest, schedule};
}

function simulateProper(debts, extra, strategy) {
  let items = debts.map(d=>({...d, balance:Number(d.balance), rate:Number(d.rate), minPayment:Number(d.minPayment)})).filter(d=>d.balance>0);
  const order = (a,b)=> strategy==='snowball' ? (a.balance-b.balance || b.rate-a.rate) : (b.rate-a.rate || a.balance-b.balance);
  let months=0, totalInterest=0;
  const schedule=[{month:0,balance:items.reduce((s,d)=>s+d.balance,0)}];
  const baseMin = items.reduce((s,d)=>s+d.minPayment,0);
  while (items.some(d=>d.balance>0.01) && months<360) {
    months++;
    let budget = baseMin + extra;
    // interest + min payments
    for (const d of items) {
      if (d.balance<=0) continue;
      const interest = d.balance * (d.rate/100/12);
      totalInterest += interest;
      d.balance += interest;
    }
    // pay minimums first
    for (const d of items) {
      if (d.balance<=0) continue;
      const pay = Math.min(d.minPayment, d.balance, budget);
      d.balance -= pay; budget -= pay;
    }
    // remaining budget to strategy target
    const active = items.filter(d=>d.balance>0.01).sort(order);
    for (const d of active) {
      if (budget<=0) break;
      const pay = Math.min(budget, d.balance);
      d.balance -= pay; budget -= pay;
    }
    schedule.push({month:months,balance:Math.max(0,items.reduce((s,d)=>s+d.balance,0))});
    items = items.filter(d=>d.balance>0.01);
  }
  return {months, totalInterest, schedule};
}

export default function debt() {
  const node = el(`<div>
    <div class="section-head"><div><h2>Debt Payoff <span class="muted" style="font-size:.7em">الديون</span></h2><p>Snowball vs avalanche, with recomputed payoff schedule and total interest.</p></div>
      <div class="row"><button class="btn primary" id="addDebt">Add debt</button></div>
    </div>
    <div class="card" style="margin-bottom:16px">
      <div class="row" style="justify-content:space-between;align-items:end">
        <div class="row"><div class="field" style="margin:0"><label>Strategy</label><select id="strategy"><option value="avalanche">Avalanche (highest rate first)</option><option value="snowball">Snowball (smallest balance first)</option></select></div>
        <div class="field" style="margin:0"><label>Extra monthly payment (EGP)</label><input id="extra" type="number" min="0" value="500" style="width:180px"></div></div>
        <div id="summary" class="row"></div>
      </div>
    </div>
    <div class="grid-2">
      <div class="card"><h3>Debts</h3><div id="debtList"></div></div>
      <div class="card"><h3>Amortization (remaining balance)</h3><div id="chart"></div></div>
    </div>
  </div>`);

  function openEditor(existing) {
    const d = existing || {name:'',balance:0,rate:20,minPayment:0};
    const m = modal(`<h3>${existing?'Edit':'Add'} debt</h3>
      <div class="form-grid">
        <div class="field span-2"><label>Name</label><input id="dName" value="${escapeHtml(d.name)}"></div>
        <div class="field"><label>Balance (EGP)</label><input id="dBal" type="number" min="0" value="${d.balance}"></div>
        <div class="field"><label>Annual rate (%)</label><input id="dRate" type="number" min="0" step="0.1" value="${d.rate}"></div>
        <div class="field"><label>Min payment (EGP)</label><input id="dMin" type="number" min="0" value="${d.minPayment}"></div>
      </div>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn primary" id="dSave">Save</button></div>`);
    m.querySelector('#dSave').onclick=()=>{
      const name=m.querySelector('#dName').value.trim(); if(!name) return;
      const balance=Math.max(0,Number(m.querySelector('#dBal').value||0));
      const rate=Math.max(0,Number(m.querySelector('#dRate').value||0));
      const minPayment=Math.max(0,Number(m.querySelector('#dMin').value||0));
      update(s=>{ if(existing) Object.assign(s.debts.find(x=>x.id===existing.id),{name,balance,rate,minPayment}); else s.debts.push({id:uid(),name,balance,rate,minPayment}); return s; });
      m.remove();
    };
  }

  function render() {
    const s = getState();
    const strategy = node.querySelector('#strategy').value;
    const extra = Math.max(0, Number(node.querySelector('#extra').value||0));
    const res = simulateProper(s.debts, extra, strategy);
    node.querySelector('#summary').innerHTML = `
      <span class="pill">Payoff: <strong style="color:var(--gold2)">${res.months} months</strong></span>
      <span class="pill">Total interest: <strong style="color:var(--gold2)">${EGP(res.totalInterest)}</strong></span>`;
    const list = node.querySelector('#debtList'); list.innerHTML='';
    s.debts.forEach(d=>{
      const row = el(`<div style="padding:12px 0;border-bottom:1px solid rgba(255,255,255,.06);display:flex;justify-content:space-between;gap:10px;align-items:center">
        <div><div style="font-weight:600">${escapeHtml(d.name)}</div><div class="muted" style="font-size:.78rem">${EGP(d.balance)} · ${d.rate}% APR · min ${EGP(d.minPayment)}</div></div>
        <div class="row"><button class="btn sm" data-edit>Edit</button><button class="btn sm danger" data-del>×</button></div>
      </div>`);
      row.querySelector('[data-edit]').onclick=()=>openEditor(d);
      row.querySelector('[data-del]').onclick=()=>{ if(confirm('Delete debt?')) update(s=>{ s.debts=s.debts.filter(x=>x.id!==d.id); return s; }); };
      list.append(row);
    });
    if (!s.debts.length) list.append(el('<div class="muted">No debts added. Add one to see the payoff schedule.</div>'));

    const chart = node.querySelector('#chart'); chart.innerHTML='';
    const step = Math.max(1, Math.floor(res.schedule.length/12));
    const sampled = res.schedule.filter((_,i)=>i%step===0 || i===res.schedule.length-1);
    chart.append(lineChart({
      labels: sampled.map(p=>`M${p.month}`),
      series: [{name:'Remaining balance', color:'#d4a24e', values: sampled.map(p=>p.balance)}],
      height:280, yFmt:v=>EGP(v,true), valueFmt:v=>EGP(v)
    }));
  }

  node.querySelector('#addDebt').onclick=()=>openEditor(null);
  node.querySelector('#strategy').onchange=render;
  node.querySelector('#extra').oninput=render;
  render(); subscribe(render);
  return node;
}
