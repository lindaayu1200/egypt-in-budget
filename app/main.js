import { META } from './data.js';
import { getState, subscribe } from './store.js';
import { route, start, navLink, syncNav } from './router.js';
import { monthLabel } from './format.js';
import dashboard from './views/dashboard.js';
import envelopes from './views/envelopes.js';
import transactions from './views/transactions.js';
import bills from './views/bills.js';
import goals from './views/goals.js';
import debt from './views/debt.js';
import context from './views/context.js';
import reports from './views/reports.js';
import settings from './views/settings.js';

document.title = META.title;
const nav = document.getElementById('nav');
const items = [
  ['/', 'Dashboard', 'اللوحة'],
  ['/envelopes', 'Envelopes', 'الأظرف'],
  ['/transactions', 'Transactions', 'المعاملات'],
  ['/bills', 'Bills Calendar', 'الفواتير'],
  ['/goals', 'Savings Goals', 'الأهداف'],
  ['/debt', 'Debt Payoff', 'الديون'],
  ['/context', 'Prices in Egypt', 'الأسعار'],
  ['/reports', 'Reports', 'التقارير'],
  ['/settings', 'Settings', 'الإعدادات'],
];
items.forEach(([p,l,s]) => nav.append(navLink(p,l,s)));
syncNav();

route('/', dashboard);
route('/envelopes', envelopes);
route('/transactions', transactions);
route('/bills', bills);
route('/goals', goals);
route('/debt', debt);
route('/context', context);
route('/reports', reports);
route('/settings', settings);
route('*', dashboard);

function updateChrome() {
  const st = getState();
  document.getElementById('topbarMeta').textContent = `${st.settings.family} · ${monthLabel(st.settings.month)}`;
  const h = location.hash.replace(/^#/, '') || '/';
  const current = items.find(i=>i[0]===h);
  document.getElementById('topbarPage').textContent = current ? current[1] : 'Dashboard';
}
window.addEventListener('hashchange', updateChrome);
subscribe(updateChrome);
updateChrome();

const menuBtn = document.getElementById('menuBtn');
const scrim = document.getElementById('scrim');
const closeMenu = () => document.body.classList.remove('menu-open');
menuBtn.addEventListener('click', ()=>document.body.classList.toggle('menu-open'));
scrim.addEventListener('click', closeMenu);
window.addEventListener('hashchange', closeMenu);

start(document.getElementById('app'));
