import { uid } from './format.js';
import { META } from './data.js';

const KEY = 'mizan-al-bayt-v1';

function seed() {
  const month = META.month;
  return {
    settings: { currency: 'EGP', month, family: META.family },
    envelopes: [
      {id:uid(), name:'Rent & housing', group:'Needs', budget:12000, color:'#d4a24e'},
      {id:uid(), name:'Groceries & food', group:'Needs', budget:9500, color:'#c47a5a'},
      {id:uid(), name:'Utilities & internet', group:'Needs', budget:2200, color:'#8fa3bf'},
      {id:uid(), name:'Transport', group:'Needs', budget:2800, color:'#6ea89a'},
      {id:uid(), name:'Health & medicine', group:'Needs', budget:1800, color:'#7d8bd1'},
      {id:uid(), name:'Education & tutoring', group:'Needs', budget:3500, color:'#b8873d'},
      {id:uid(), name:'Household supplies', group:'Needs', budget:1200, color:'#9aa5b1'},
      {id:uid(), name:'Dining out & cafes', group:'Wants', budget:2000, color:'#e0b86a'},
      {id:uid(), name:'Clothing & personal', group:'Wants', budget:1500, color:'#cf8f6b'},
      {id:uid(), name:'Entertainment', group:'Wants', budget:1200, color:'#8c9ad8'},
      {id:uid(), name:'Family gifts & charity', group:'Wants', budget:1500, color:'#7ab5a5'},
      {id:uid(), name:'Emergency fund', group:'Savings', budget:3000, color:'#d4a24e'},
      {id:uid(), name:'Gold & long-term savings', group:'Savings', budget:2500, color:'#b8873d'},
      {id:uid(), name:'Goal: Summer in Alexandria', group:'Savings', budget:1500, color:'#6ea89a'}
    ],
    transactions: [],
    bills: [],
    goals: [],
    debts: []
  };
}

function seedRich() {
  const s = seed();
  const e = Object.fromEntries(s.envelopes.map(x=>[x.name,x.id]));
  const m = s.settings.month;
  s.transactions = [
    {id:uid(), date:`${m}-01`, amount:12000, envelopeId:e['Rent & housing'], note:'November rent - Giza apartment'},
    {id:uid(), date:`${m}-02`, amount:1850, envelopeId:e['Groceries & food'], note:'Metro Market weekly shop'},
    {id:uid(), date:`${m}-03`, amount:420, envelopeId:e['Transport'], note:'Uber & metro card top-up'},
    {id:uid(), date:`${m}-04`, amount:650, envelopeId:e['Utilities & internet'], note:'WE internet'},
    {id:uid(), date:`${m}-05`, amount:2300, envelopeId:e['Groceries & food'], note:'Vegetables, meat, bread'},
    {id:uid(), date:`${m}-06`, amount:350, envelopeId:e['Dining out & cafes'], note:'Koshary & tea'},
    {id:uid(), date:`${m}-07`, amount:900, envelopeId:e['Health & medicine'], note:'Pharmacy'},
    {id:uid(), date:`${m}-08`, amount:1750, envelopeId:e['Education & tutoring'], note:'Math tutor - 2 sessions'},
    {id:uid(), date:`${m}-09`, amount:1450, envelopeId:e['Groceries & food'], note:'Carrefour'},
    {id:uid(), date:`${m}-10`, amount:280, envelopeId:e['Entertainment'], note:'Family outing'},
    {id:uid(), date:`${m}-11`, amount:760, envelopeId:e['Transport'], note:'Fuel contribution'},
    {id:uid(), date:`${m}-12`, amount:980, envelopeId:e['Household supplies'], note:'Cleaning & detergents'},
    {id:uid(), date:`${m}-13`, amount:500, envelopeId:e['Family gifts & charity'], note:'Charity donation'},
    {id:uid(), date:`${m}-14`, amount:2100, envelopeId:e['Groceries & food'], note:'Bulk staples & oil'},
    {id:uid(), date:`${m}-15`, amount:3000, envelopeId:e['Emergency fund'], note:'Monthly emergency transfer'},
    {id:uid(), date:`${m}-16`, amount:1200, envelopeId:e['Clothing & personal'], note:'School shoes'},
    {id:uid(), date:`${m}-17`, amount:450, envelopeId:e['Dining out & cafes'], note:'Friday family lunch'},
    {id:uid(), date:`${m}-18`, amount:2500, envelopeId:e['Gold & long-term savings'], note:'Gold savings installment'},
    {id:uid(), date:`${m}-19`, amount:780, envelopeId:e['Utilities & internet'], note:'Electricity bill'},
    {id:uid(), date:`${m}-20`, amount:1500, envelopeId:e['Goal: Summer in Alexandria'], note:'Alexandria trip fund'}
  ];
  s.bills = [
    {id:uid(), name:'Rent', amount:12000, dueDay:1, envelopeId:e['Rent & housing'], paid:true},
    {id:uid(), name:'Electricity', amount:850, dueDay:19, envelopeId:e['Utilities & internet'], paid:true},
    {id:uid(), name:'Natural gas', amount:220, dueDay:22, envelopeId:e['Utilities & internet'], paid:false},
    {id:uid(), name:'WE Internet', amount:650, dueDay:4, envelopeId:e['Utilities & internet'], paid:true},
    {id:uid(), name:'Mobile plans', amount:480, dueDay:25, envelopeId:e['Utilities & internet'], paid:false},
    {id:uid(), name:'School bus', amount:1800, dueDay:5, envelopeId:e['Education & tutoring'], paid:false},
    {id:uid(), name:'Tutoring center', amount:1500, dueDay:28, envelopeId:e['Education & tutoring'], paid:false}
  ];
  s.goals = [
    {id:uid(), name:'Emergency fund (3 months)', target:90000, saved:34500, monthly:3000, color:'#d4a24e'},
    {id:uid(), name:'Summer in Alexandria', target:18000, saved:7200, monthly:1500, color:'#6ea89a'},
    {id:uid(), name:'New laptop for studies', target:28000, saved:11200, monthly:1200, color:'#7d8bd1'}
  ];
  s.debts = [
    {id:uid(), name:'Credit card balance', balance:14500, rate:28, minPayment:900},
    {id:uid(), name:'Appliance installment', balance:8200, rate:18, minPayment:650}
  ];
  s.income = 48000;
  return s;
}

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seedRich();
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.envelopes) return seedRich();
    return parsed;
  } catch { return seedRich(); }
}

function save() { localStorage.setItem(KEY, JSON.stringify(state)); listeners.forEach(fn=>fn(state)); }
export function getState() { return state; }
export function subscribe(fn) { listeners.add(fn); return ()=>listeners.delete(fn); }
export function setState(patch) { state = { ...state, ...patch }; save(); }
export function update(fn) { state = fn(structuredClone(state)); save(); }
export function resetSeed() { state = seedRich(); save(); }
export function exportJSON() { return JSON.stringify(state, null, 2); }
export function importState(obj) { state = obj; save(); }

export function monthTx(state, ym = state.settings.month) {
  return state.transactions.filter(t => t.date && t.date.startsWith(ym));
}
export function spentByEnvelope(state, ym = state.settings.month) {
  const map = {};
  for (const t of monthTx(state, ym)) map[t.envelopeId] = (map[t.envelopeId]||0) + Number(t.amount||0);
  return map;
}
export function totalSpent(state, ym=state.settings.month) { return monthTx(state,ym).reduce((s,t)=>s+Number(t.amount||0),0); }
export function totalBudget(state) { return state.envelopes.reduce((s,e)=>s+Number(e.budget||0),0); }
