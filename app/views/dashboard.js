import { getState, totalSpent, totalBudget, spentByEnvelope, monthTx } from '../store.js';
import { EGP, monthLabel, escapeHtml } from '../format.js';
import { META } from '../data.js';
import { el, animateCount } from '../ui.js';
import { sparkline } from '../charts.js';

export default function dashboard() {
  const st = getState();
  const ym = st.settings.month;
  const income = Number(st.income || 48000);
  const spent = totalSpent(st, ym);
  const remaining = income - spent;
  const savings = st.envelopes.filter(e=>e.group==='Savings').reduce((s,e)=>s + (spentByEnvelope(st,ym)[e.id]||0), 0);
  const savingsRate = income ? (savings / income * 100) : 0;
  const byEnv = spentByEnvelope(st, ym);
  const tx = monthTx(st, ym);

  const days = [...new Set(tx.map(t=>t.date))].sort();
  const daily = days.map(d => tx.filter(t=>t.date===d).reduce((s,t)=>s+Number(t.amount),0));
  const spark = sparkline(daily.length?daily:[0,0,0,0,0], {width:320,height:64,color:'#d4a24e'});

  const node = el(`<div>
    <section class="hero anim-in">
      <div class="hero-grid">
        <div>
          <div class="eyebrow">ميزان البيت · Mizan al-Bayt</div>
          <h1>${escapeHtml(st.settings.family)}<span class="ar">ميزانية البيت المصري — ${escapeHtml(monthLabel(ym))}</span></h1>
          <p>A dark, cinematic household budget for a Cairo/Giza family: 14 envelopes, live bills, savings goals, debt payoff, and real Egypt price context. Every figure updates instantly and stays in your browser.</p>
          <div class="hero-meta">
            <span class="pill">14 envelopes</span>
            <span class="pill">EGP currency</span>
            <span class="pill">LocalStorage</span>
            <span class="pill">Real World Bank data</span>
          </div>
        </div>
        <div class="card" style="background:rgba(0,0,0,.18)">
          <div class="sub">Daily spend sparkline</div>
          <div id="sparkWrap"></div>
          <div class="muted" style="font-size:.78rem;margin-top:8px">Based on ${tx.length} transactions in ${escapeHtml(monthLabel(ym))}.</div>
        </div>
      </div>
      <div class="kpi-hero">
        <div class="kpi"><div class="label">Monthly income</div><div class="value" id="kIncome">—</div><div class="delta">Planned household inflow</div></div>
        <div class="kpi"><div class="label">Spent</div><div class="value" id="kSpent">—</div><div class="delta warn">${tx.length} transactions</div></div>
        <div class="kpi"><div class="label">Remaining</div><div class="value" id="kRem">—</div><div class="delta ${remaining>=0?'good':'warn'}">${remaining>=0?'On track':'Over income'}</div></div>
        <div class="kpi"><div class="label">Savings rate</div><div class="value" id="kSav">—</div><div class="delta good">Envelope savings captured</div></div>
      </div>
    </section>

    <div class="grid-2">
      <section class="card">
        <h2>Envelope overview</h2>
        <div class="sub">14 envelopes across Needs, Wants, and Savings.</div>
        <div id="envOverview"></div>
      </section>
      <section class="card">
        <h2>Upcoming bills</h2>
        <div class="sub">Next due dates from your bills calendar.</div>
        <div id="upcomingBills"></div>
        <div style="margin-top:14px"><a class="btn sm" href="#/bills">Open bills calendar</a></div>
      </section>
    </div>
  </div>`);

  node.querySelector('#sparkWrap').append(spark);
  animateCount(node.querySelector('#kIncome'), income, EGP, 950);
  animateCount(node.querySelector('#kSpent'), spent, EGP, 950);
  animateCount(node.querySelector('#kRem'), remaining, EGP, 950);
  animateCount(node.querySelector('#kSav'), savingsRate, v => `${Number(v).toFixed(1)}%`, 950);

  const envWrap = node.querySelector('#envOverview');
  st.envelopes.slice(0,8).forEach(e=>{
    const sp = byEnv[e.id]||0;
    const pct = e.budget ? Math.min(100, sp/e.budget*100) : 0;
    const over = sp > e.budget;
    envWrap.append(el(`<div class="envelope-item">
      <div><div class="env-name">${escapeHtml(e.name)}</div><div class="env-meta"><span class="tag ${e.group==='Needs'?'need':e.group==='Wants'?'want':'save'}">${e.group}</span></div></div>
      <div class="bar ${over?'over':''}"><i style="width:${pct}%"></i></div>
      <div class="env-nums"><strong>${EGP(e.budget-sp)}</strong>${EGP(sp)} / ${EGP(e.budget)}</div>
    </div>`));
  });
  envWrap.append(el(`<div style="margin-top:12px"><a class="btn sm" href="#/envelopes">View all 14 envelopes</a></div>`));

  const billsWrap = node.querySelector('#upcomingBills');
  const upcoming = [...st.bills].sort((a,b)=>a.dueDay-b.dueDay).slice(0,5);
  if (!upcoming.length) billsWrap.append(el('<div class="muted">No bills yet.</div>'));
  upcoming.forEach(b=>{
    billsWrap.append(el(`<div class="list-clean"><li style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06);display:flex;justify-content:space-between;gap:12px">
      <div><div style="font-weight:600">${escapeHtml(b.name)}</div><div class="muted" style="font-size:.78rem">Due day ${b.dueDay} · ${b.paid?'Paid':'Unpaid'}</div></div>
      <div style="text-align:right"><div style="color:var(--gold2);font-weight:650">${EGP(b.amount)}</div><span class="tag ${b.paid?'save':'want'}">${b.paid?'Paid':'Due'}</span></div>
    </li></div>`));
  });

  return node;
}
