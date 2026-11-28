import { getState, spentByEnvelope, monthTx } from '../store.js';
import { EGP, escapeHtml, monthLabel } from '../format.js';
import { el } from '../ui.js';
import { barChart, lineChart, donutChart } from '../charts.js';

export default function reports() {
  const s = getState();
  const ym = s.settings.month;
  const byEnv = spentByEnvelope(s, ym);
  const envs = s.envelopes.filter(e=> (byEnv[e.id]||0) > 0);
  const tx = monthTx(s, ym);
  const total = tx.reduce((a,t)=>a+Number(t.amount||0),0);
  const income = Number(s.income||48000);

  // previous month
  const [y,m] = ym.split('-').map(Number);
  const prev = new Date(y, m-2, 1);
  const pym = `${prev.getFullYear()}-${String(prev.getMonth()+1).padStart(2,'0')}`;
  const prevTx = s.transactions.filter(t=>t.date.startsWith(pym));
  const prevTotal = prevTx.reduce((a,t)=>a+Number(t.amount||0),0);

  const byGroup = {Needs:0,Wants:0,Savings:0};
  s.envelopes.forEach(e=>{ byGroup[e.group]=(byGroup[e.group]||0)+(byEnv[e.id]||0); });
  const savingsRate = income ? (byGroup.Savings/income*100) : 0;

  // trend over available months
  const months = [...new Set(s.transactions.map(t=>t.date.slice(0,7)))].sort();
  const monthTotals = months.map(mm => s.transactions.filter(t=>t.date.startsWith(mm)).reduce((a,t)=>a+Number(t.amount||0),0));
  const monthSavings = months.map(mm => {
    const be = {}; s.transactions.filter(t=>t.date.startsWith(mm)).forEach(t=>be[t.envelopeId]=(be[t.envelopeId]||0)+Number(t.amount));
    return s.envelopes.filter(e=>e.group==='Savings').reduce((a,e)=>a+(be[e.id]||0),0) / income * 100;
  });

  const biggest = envs.map(e=>({name:e.name, spent:byEnv[e.id]||0})).sort((a,b)=>b.spent-a.spent)[0];

  const node = el(`<div>
    <div class="section-head"><div><h2>Reports <span class="muted" style="font-size:.7em">التقارير</span></h2><p>Monthly summary, comparisons, and insights computed from your actual data.</p></div></div>
    <div class="kpi-grid">
      <div class="card kpi"><div class="label">Month spend</div><div class="value">${EGP(total)}</div><div class="delta">${escapeHtml(monthLabel(ym))}</div></div>
      <div class="card kpi"><div class="label">vs previous month</div><div class="value" style="color:${total>prevTotal?'#ff9ca5':'#7ab5a5'}">${prevTotal? ((total-prevTotal)/prevTotal*100).toFixed(1)+'%':'N/A'}</div><div class="delta">${prevTotal?EGP(prevTotal)+' in '+monthLabel(pym):'No prior data'}</div></div>
      <div class="card kpi"><div class="label">Savings rate</div><div class="value">${savingsRate.toFixed(1)}%</div><div class="delta good">From savings envelopes</div></div>
      <div class="card kpi"><div class="label">Biggest category</div><div class="value" style="font-size:1.2rem">${escapeHtml(biggest?.name||'—')}</div><div class="delta">${biggest?EGP(biggest.spent):''}</div></div>
    </div>

    <div class="grid-2">
      <div class="card"><h3>Spend by envelope</h3><div id="envBar"></div></div>
      <div class="card"><h3>Spend by group</h3><div id="groupDonut"></div></div>
    </div>
    <div class="grid-2">
      <div class="card"><h3>Month-over-month spend</h3><div id="mom"></div></div>
      <div class="card"><h3>Savings rate trend</h3><div id="savTrend"></div></div>
    </div>
    <div class="card"><h3>Insight</h3><p style="line-height:1.8;color:#d6deea;margin:0" id="insight"></p></div>
  </div>`);

  const labels = envs.map(e=>e.name.length>12?e.name.slice(0,11)+'…':e.name);
  const vals = envs.map(e=>byEnv[e.id]||0);
  node.querySelector('#envBar').append(barChart({labels, values:vals, height:280, color:'#d4a24e', yFmt:v=>EGP(v,true), valueFmt:v=>EGP(v)}));
  node.querySelector('#groupDonut').append(donutChart({
    items:[
      {label:'Needs', value:byGroup.Needs, color:'#d4a24e'},
      {label:'Wants', value:byGroup.Wants, color:'#8fa3bf'},
      {label:'Savings', value:byGroup.Savings, color:'#6ea89a'},
    ], height:260, valueFmt:v=>EGP(v)
  }));
  if (months.length) {
    node.querySelector('#mom').append(lineChart({labels:months.map(m=>m.slice(5)), series:[{name:'Spend',color:'#d4a24e',values:monthTotals}], height:260, yFmt:v=>EGP(v,true), valueFmt:v=>EGP(v)}));
    node.querySelector('#savTrend').append(lineChart({labels:months.map(m=>m.slice(5)), series:[{name:'Savings rate',color:'#6ea89a',values:monthSavings}], height:260, yFmt:v=>v.toFixed(0)+'%', valueFmt:v=>v.toFixed(1)+'%'}));
  } else {
    node.querySelector('#mom').innerHTML='<div class="muted">No data yet.</div>';
    node.querySelector('#savTrend').innerHTML='<div class="muted">No data yet.</div>';
  }

  const overs = s.envelopes.filter(e=>(byEnv[e.id]||0)>e.budget);
  const insight = biggest ? `In ${monthLabel(ym)}, your largest spending category was <strong style="color:var(--gold2)">${escapeHtml(biggest.name)}</strong> at ${EGP(biggest.spent)}. ` +
    (overs.length ? `${overs.length} envelope(s) are over budget: ${overs.map(e=>escapeHtml(e.name)).join(', ')}. ` : 'All envelopes are within budget. ') +
    `Savings envelopes captured ${EGP(byGroup.Savings)} (${savingsRate.toFixed(1)}% of income). ` +
    (prevTotal ? `Compared with ${monthLabel(pym)}, spending is ${total>prevTotal?'up':'down'} ${Math.abs((total-prevTotal)/prevTotal*100).toFixed(1)}%.` : '') 
    : 'Add transactions to generate insights.';
  node.querySelector('#insight').innerHTML = insight;
  return node;
}
