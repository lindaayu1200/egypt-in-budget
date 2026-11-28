import { SERIES, EXPENSE_BREAKDOWN } from '../data.js';
import { el } from '../ui.js';
import { lineChart, barChart, donutChart } from '../charts.js';
import { EGP } from '../format.js';

export default function context() {
  const node = el(`<div>
    <div class="section-head"><div><h2>Prices in Egypt <span class="muted" style="font-size:.7em">الأسعار في مصر</span></h2><p>Real World Bank indicators and an illustrative CAPMAS-themed household breakdown. Every chart carries source and year.</p></div></div>

    <div class="grid-2">
      <div class="card"><h3>Inflation, consumer prices</h3><div class="sub">Annual % change — shows pressure on household purchasing power.</div><div id="inflChart"></div><div class="source-note">Source: ${SERIES.inflation.source}. Years: ${SERIES.inflation.values[0].year}–${SERIES.inflation.values.at(-1).year}.</div></div>
      <div class="card"><h3>Consumer price index</h3><div class="sub">Index (2010 = 100) — cumulative price level rise.</div><div id="cpiChart"></div><div class="source-note">Source: ${SERIES.cpi.source}. Years: ${SERIES.cpi.values[0].year}–${SERIES.cpi.values.at(-1).year}.</div></div>
    </div>

    <div class="grid-2">
      <div class="card"><h3>Household expenditure breakdown</h3><div class="sub">Illustrative category shares inspired by CAPMAS HIECS themes.</div><div id="expChart"></div><div class="source-note">Source: ${EXPENSE_BREAKDOWN.source} Year: ${EXPENSE_BREAKDOWN.year}.</div></div>
      <div class="card"><h3>GDP per capita</h3><div class="sub">Current US$ — macro context for income pressure.</div><div id="gdpChart"></div><div class="source-note">Source: ${SERIES.gdpPerCapita.source}. Years: ${SERIES.gdpPerCapita.values[0].year}–${SERIES.gdpPerCapita.values.at(-1).year}.</div></div>
    </div>

    <div class="grid-2">
      <div class="card"><h3>Unemployment</h3><div class="sub">% of total labor force (ILO modeled estimate).</div><div id="unempChart"></div><div class="source-note">Source: ${SERIES.unemployment.source}. Years: ${SERIES.unemployment.values[0].year}–${SERIES.unemployment.values.at(-1).year}.</div></div>
      <div class="card"><h3>Poverty & inequality</h3><div class="sub">Poverty headcount ($3.00/day, 2021 PPP) and Gini index.</div><div id="povChart"></div><div class="source-note">Source: ${SERIES.poverty.source}; ${SERIES.gini.source}. Sparse years shown as available.</div></div>
    </div>

    <div class="card">
      <h3>How inflation reshapes a household budget</h3>
      <div style="line-height:1.8;color:#d6deea;max-width:900px">
        <p>Egypt's consumer inflation spiked to <strong style="color:var(--gold2)">33.9%</strong> in 2023 and <strong style="color:var(--gold2)">28.3%</strong> in 2024 (World Bank FP.CPI.TOTL.ZG), while the CPI index rose from 162 in 2015 to 712 in 2025 (FP.CPI.TOTL, 2010=100). For a household like the El-Sayed family in Giza, this means a fixed EGP budget buys less each month, especially in food-heavy baskets.</p>
        <p>The illustrative CAPMAS-themed breakdown shows food and beverages at 37% of spending — the category most exposed to price shocks. When prices rise quickly, envelopes for groceries, transport, and utilities need frequent review, while savings goals should be stress-tested against real (inflation-adjusted) value. Mizan al-Bayt uses envelopes to make those tradeoffs visible: when one envelope overruns, another must give.</p>
      </div>
    </div>
  </div>`);

  node.querySelector('#inflChart').append(lineChart({
    labels: SERIES.inflation.values.map(v=>String(v.year)),
    series:[{name:'Inflation', color:'#d4a24e', values:SERIES.inflation.values.map(v=>v.value)}],
    height:260, yFmt:v=>v.toFixed(0)+'%', valueFmt:v=>v.toFixed(2)+'%'
  }));
  node.querySelector('#cpiChart').append(lineChart({
    labels: SERIES.cpi.values.map(v=>String(v.year)),
    series:[{name:'CPI', color:'#8fa3bf', values:SERIES.cpi.values.map(v=>v.value)}],
    height:260, yFmt:v=>v.toFixed(0), valueFmt:v=>v.toFixed(1)
  }));
  node.querySelector('#expChart').append(donutChart({
    items: EXPENSE_BREAKDOWN.values.map(v=>({label:v.label,value:v.value,color:v.color})),
    height:280, valueFmt:v=>v.toFixed(1)+'%'
  }));
  node.querySelector('#gdpChart').append(barChart({
    labels: SERIES.gdpPerCapita.values.map(v=>"'"+String(v.year).slice(2)),
    values: SERIES.gdpPerCapita.values.map(v=>v.value),
    height:260, color:'#6ea89a', yFmt:v=>'$'+(v/1000).toFixed(1)+'k', valueFmt:v=>'US$ '+v.toFixed(0)
  }));
  node.querySelector('#unempChart').append(lineChart({
    labels: SERIES.unemployment.values.map(v=>String(v.year)),
    series:[{name:'Unemployment', color:'#c47a5a', values:SERIES.unemployment.values.map(v=>v.value)}],
    height:260, yFmt:v=>v.toFixed(0)+'%', valueFmt:v=>v.toFixed(2)+'%'
  }));
  // poverty & gini combined as grouped bars by making two series lines? simpler: two bar charts in one svg not supported; use lineChart with two series on shared year axis.
  const years = [...new Set([...SERIES.poverty.values.map(v=>v.year),...SERIES.gini.values.map(v=>v.year)])].sort();
  const povMap = Object.fromEntries(SERIES.poverty.values.map(v=>[v.year,v.value]));
  const giniMap = Object.fromEntries(SERIES.gini.values.map(v=>[v.year,v.value]));
  node.querySelector('#povChart').append(lineChart({
    labels: years.map(String),
    series:[
      {name:'Poverty $3/day PPP %', color:'#d4a24e', values: years.map(y=>povMap[y]??null).map((v,i,a)=>v==null? (a.find(x=>x!=null)||0):v)},
      {name:'Gini index', color:'#7d8bd1', values: years.map(y=>giniMap[y]??null).map((v,i,a)=>v==null? (a.find(x=>x!=null)||0):v)}
    ].map(s=>({...s, values:s.values})),
    height:260, yFmt:v=>v.toFixed(0), valueFmt:v=>v.toFixed(1)
  }));
  // fix null handling by rebuilding cleanly
  const povChart = node.querySelector('#povChart'); povChart.innerHTML='';
  const pVals = years.map(y=>povMap[y]);
  const gVals = years.map(y=>giniMap[y]);
  // simple approach: only plot years where both exist? no, show all years, connect through gaps by filtering nulls per series -> easier: separate mini charts. Instead build custom combined with filtered points.
  const mkSeries = (name,color,map) => ({name,color,values:years.filter(y=>map[y]!=null).map(y=>map[y]), labels:years.filter(y=>map[y]!=null).map(String)});
  const ps = mkSeries('Poverty $3/day %','#d4a24e',povMap);
  const gs = mkSeries('Gini index','#7d8bd1',giniMap);
  // draw as bars side by side? just use two line charts stacked
  povChart.append(lineChart({labels:ps.labels, series:[{name:ps.name,color:ps.color,values:ps.values}], height:130, yFmt:v=>v.toFixed(1), valueFmt:v=>v.toFixed(1)}));
  povChart.append(lineChart({labels:gs.labels, series:[{name:gs.name,color:gs.color,values:gs.values}], height:130, yFmt:v=>v.toFixed(0), valueFmt:v=>v.toFixed(1)}));

  return node;
}
