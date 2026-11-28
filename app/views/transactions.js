import { getState, update, monthTx } from '../store.js';
import { EGP, escapeHtml, uid, monthLabel } from '../format.js';
import { el } from '../ui.js';

export default function transactions() {
  const st = getState();
  const node = el(`<div>
    <div class="section-head"><div><h2>Transactions <span class="muted" style="font-size:.7em">المعاملات</span></h2><p>Add, filter, and delete transactions. Totals update everywhere instantly.</p></div></div>
    <div class="card" style="margin-bottom:16px">
      <h3>Add transaction</h3>
      <div class="form-grid">
        <div class="field"><label>Amount (EGP)</label><input id="tAmt" type="number" min="0" step="1" placeholder="0"></div>
        <div class="field"><label>Category / Envelope</label><select id="tEnv"></select></div>
        <div class="field"><label>Date</label><input id="tDate" type="date"></div>
        <div class="field"><label>Note</label><input id="tNote" placeholder="e.g. Metro Market"></div>
      </div>
      <div class="row"><button class="btn primary" id="tAdd">Add transaction</button><div class="muted" id="tMsg"></div></div>
    </div>
    <div class="card">
      <div class="row" style="justify-content:space-between;margin-bottom:12px">
        <h3 style="margin:0">Ledger</h3>
        <div class="row">
          <select id="fMonth" style="width:auto"></select>
          <select id="fEnv" style="width:auto"></select>
        </div>
      </div>
      <div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Envelope</th><th>Note</th><th class="right">Amount</th><th></th></tr></thead><tbody id="tBody"></tbody></table></div>
      <div class="muted" id="tTotal" style="margin-top:12px"></div>
    </div>
  </div>`);

  const envSel = node.querySelector('#tEnv');
  const fEnv = node.querySelector('#fEnv');
  const fMonth = node.querySelector('#fMonth');

  function fillSelectors() {
    const s = getState();
    envSel.innerHTML = s.envelopes.map(e=>`<option value="${e.id}">${escapeHtml(e.name)}</option>`).join('');
    fEnv.innerHTML = `<option value="all">All envelopes</option>` + s.envelopes.map(e=>`<option value="${e.id}">${escapeHtml(e.name)}</option>`).join('');
    const months = [...new Set(s.transactions.map(t=>t.date.slice(0,7)))].sort().reverse();
    if (!months.includes(s.settings.month)) months.unshift(s.settings.month);
    fMonth.innerHTML = months.map(m=>`<option value="${m}">${monthLabel(m)}</option>`).join('');
    fMonth.value = s.settings.month;
  }

  function renderTable() {
    const s = getState();
    const month = fMonth.value || s.settings.month;
    const env = fEnv.value || 'all';
    let tx = s.transactions.filter(t=>t.date.startsWith(month));
    if (env !== 'all') tx = tx.filter(t=>t.envelopeId===env);
    tx.sort((a,b)=>b.date.localeCompare(a.date));
    const body = node.querySelector('#tBody'); body.innerHTML='';
    const envMap = Object.fromEntries(s.envelopes.map(e=>[e.id,e]));
    tx.forEach(t=>{
      const e = envMap[t.envelopeId];
      const tr = el(`<tr>
        <td>${escapeHtml(t.date)}</td>
        <td><span class="tag ${e?.group==='Needs'?'need':e?.group==='Wants'?'want':'save'}">${escapeHtml(e?.name||'Unknown')}</span></td>
        <td>${escapeHtml(t.note||'')}</td>
        <td class="right" style="color:var(--gold2);font-weight:650">${EGP(t.amount)}</td>
        <td class="right"><button class="btn sm danger" data-del>Delete</button></td>
      </tr>`);
      tr.querySelector('[data-del]').onclick = () => { update(st=>{ st.transactions=st.transactions.filter(x=>x.id!==t.id); return st; }); renderTable(); };
      body.append(tr);
    });
    if (!tx.length) body.append(el('<tr><td colspan="5" class="muted">No transactions for this filter.</td></tr>'));
    const total = tx.reduce((s,t)=>s+Number(t.amount||0),0);
    node.querySelector('#tTotal').textContent = `${tx.length} transactions · Total ${EGP(total)}`;
  }

  fillSelectors();
  node.querySelector('#tDate').value = new Date().toISOString().slice(0,10);
  node.querySelector('#tAdd').onclick = () => {
    const amount = Number(node.querySelector('#tAmt').value);
    const envelopeId = node.querySelector('#tEnv').value;
    const date = node.querySelector('#tDate').value;
    const note = node.querySelector('#tNote').value.trim();
    const msg = node.querySelector('#tMsg');
    if (!(amount>0) || !envelopeId || !date) { msg.textContent='Enter a valid amount, category, and date.'; return; }
    update(s=>{ s.transactions.push({id:uid(), amount, envelopeId, date, note}); return s; });
    node.querySelector('#tAmt').value=''; node.querySelector('#tNote').value='';
    msg.textContent='Transaction added.';
    fillSelectors(); renderTable();
  };
  fMonth.onchange = renderTable; fEnv.onchange = renderTable;
  renderTable();
  return node;
}
