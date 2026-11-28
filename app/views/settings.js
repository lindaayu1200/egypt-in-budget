import { getState, update, resetSeed, exportJSON } from '../store.js';
import { EGP, escapeHtml, monthLabel } from '../format.js';
import { el } from '../ui.js';

export default function settings() {
  const s = getState();
  const node = el(`<div>
    <div class="section-head"><div><h2>Settings <span class="muted" style="font-size:.7em">الإعدادات</span></h2><p>Currency, month, seed data, and export. All local — no network.</p></div></div>
    <div class="grid-2">
      <div class="card">
        <h3>Household settings</h3>
        <div class="field"><label>Family name</label><input id="sFamily" value="${escapeHtml(s.settings.family)}"></div>
        <div class="field"><label>Currency symbol</label><input id="sCur" value="${escapeHtml(s.settings.currency)}"></div>
        <div class="field"><label>Budget month</label><input id="sMonth" type="month" value="${escapeHtml(s.settings.month)}"></div>
        <div class="field"><label>Monthly income (EGP)</label><input id="sIncome" type="number" min="0" value="${Number(s.income||48000)}"></div>
        <button class="btn primary" id="sSave">Save settings</button> <span class="muted" id="sMsg"></span>
      </div>
      <div class="card">
        <h3>Data</h3>
        <p class="muted" style="line-height:1.7">Your data lives in localStorage under <code>mizan-al-bayt-v1</code>. Export a JSON backup or reset the Cairo seed.</p>
        <div class="row" style="margin-top:12px">
          <button class="btn" id="sExport">Export JSON</button>
          <button class="btn danger" id="sReset">Reset seed data</button>
        </div>
        <div class="warn-box" style="margin-top:16px">Reset replaces envelopes, transactions, bills, goals, and debts with the pre-seeded El-Sayed household example.</div>
      </div>
    </div>
    <div class="card" style="margin-top:16px">
      <h3>About this entry</h3>
      <p class="muted" style="line-height:1.8;margin:0"><strong style="color:var(--text)">Mizan al-Bayt</strong> is a static, no-build, no-runtime-network household budget site built for the make.fun competition "Make the best household budget site". Real Egypt indicators are fetched at build time from World Bank Open Data and embedded in <code>app/data.js</code>. The CAPMAS expenditure breakdown is illustrative because a direct CAPMAS page was not reachable in this build session; it is labeled honestly in the UI.</p>
    </div>
  </div>`);

  node.querySelector('#sSave').onclick = () => {
    const family = node.querySelector('#sFamily').value.trim() || s.settings.family;
    const currency = node.querySelector('#sCur').value.trim() || 'EGP';
    const month = node.querySelector('#sMonth').value || s.settings.month;
    const income = Math.max(0, Number(node.querySelector('#sIncome').value||0));
    update(st=>{ st.settings.family=family; st.settings.currency=currency; st.settings.month=month; st.income=income; return st; });
    node.querySelector('#sMsg').textContent = 'Saved.';
  };
  node.querySelector('#sExport').onclick = () => {
    const blob = new Blob([exportJSON()], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='mizan-al-bayt-data.json'; a.click();
    setTimeout(()=>URL.revokeObjectURL(url), 1000);
  };
  node.querySelector('#sReset').onclick = () => {
    if (confirm('Reset all data to the El-Sayed seed?')) { resetSeed(); location.hash='#/'; location.reload(); }
  };
  return node;
}
