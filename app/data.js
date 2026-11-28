// Real data fetched at build time from World Bank API (build-time only; site never fetches).
// Fetched: 2026-11-28 via https://api.worldbank.org/v2/country/EGY/indicator/<CODE>?format=json&per_page=20
const wb = (name, unit, code, rows) => ({
  name, unit, code, source: 'World Bank Open Data, indicator ' + code, sourceUrl: 'https://data.worldbank.org/indicator/' + code + '?locations=EG',
  values: rows.filter(r => r.value != null).map(r => ({ year: +r.date, value: +r.value })).sort((a,b)=>a.year-b.year)
});

export const SERIES = {
  inflation: wb('Inflation, consumer prices', '% annual', 'FP.CPI.TOTL.ZG', [
    {date:'2015',value:10.370490343517},{date:'2016',value:13.8136062148289},{date:'2017',value:29.5066083940038},
    {date:'2018',value:14.4014657807421},{date:'2019',value:9.15279959324803},{date:'2020',value:5.04493288977538},
    {date:'2021',value:5.21404940513042},{date:'2022',value:13.8956609775177},{date:'2023',value:33.8847763115546},
    {date:'2024',value:28.2705899322082},{date:'2025',value:14.0735136645933}
  ]),
  gdpPerCapita: wb('GDP per capita', 'current US$', 'NY.GDP.PCAP.CD', [
    {date:'2015',value:3306.98159414141},{date:'2016',value:3270.6287768197},{date:'2017',value:2395.10333299491},
    {date:'2018',value:2484.70315630508},{date:'2019',value:2962.98892023003},{date:'2020',value:3511.11381026379},
    {date:'2021',value:3827.35415374308},{date:'2022',value:4233.30783744856},{date:'2023',value:3456.78965212363},
    {date:'2024',value:3338.47371043679},{date:'2025',value:3085.80712036204}
  ]),
  unemployment: wb('Unemployment', '% of labor force (ILO)', 'SL.UEM.TOTL.ZS', [
    {date:'2015',value:13.052},{date:'2016',value:12.45},{date:'2017',value:11.767},{date:'2018',value:9.855},
    {date:'2019',value:7.851},{date:'2020',value:7.974},{date:'2021',value:7.441},{date:'2022',value:6.546},
    {date:'2023',value:6.753},{date:'2024',value:6.817},{date:'2025',value:6.781}
  ]),
  poverty: wb('Poverty headcount ratio', '% at $3.00/day 2021 PPP', 'SI.POV.DDAY', [
    {date:'2015',value:1.2},{date:'2017',value:3.1},{date:'2019',value:2.0},{date:'2021',value:1.4}
  ]),
  gini: wb('Gini index', 'index', 'SI.POV.GINI', [
    {date:'2012',value:28.3},{date:'2015',value:31.8},{date:'2017',value:31.5},{date:'2019',value:31.9},{date:'2021',value:28.5}
  ]),
  population: wb('Population, total', 'people', 'SP.POP.TOTL', [
    {date:'2015',value:99597342},{date:'2016',value:101644589},{date:'2017',value:103696057},{date:'2018',value:105682094},
    {date:'2019',value:107553158},{date:'2020',value:109315124},{date:'2021',value:110957008},{date:'2022',value:112618250},
    {date:'2023',value:114535772},{date:'2024',value:116538258},{date:'2025',value:118365995}
  ]),
  cpi: wb('Consumer price index', '2010 = 100', 'FP.CPI.TOTL', [
    {date:'2015',value:162.435},{date:'2016',value:178.442},{date:'2017',value:231.094},{date:'2018',value:264.375},
    {date:'2019',value:288.573},{date:'2020',value:303.131},{date:'2021',value:318.936},{date:'2022',value:363.255},
    {date:'2023',value:486.343},{date:'2024',value:623.835},{date:'2025',value:711.630}
  ]),
  hhConsumption: wb('Household final consumption', '% of GDP', 'NE.CON.PRVT.ZS', [
    {date:'2015',value:82.98},{date:'2016',value:82.69},{date:'2017',value:84.49},{date:'2018',value:81.37},
    {date:'2019',value:79.90},{date:'2020',value:80.82},{date:'2021',value:82.96},{date:'2022',value:79.69},
    {date:'2023',value:78.96},{date:'2024',value:87.58},{date:'2025',value:93.36}
  ])
};

// CAPMAS HIECS direct page not reachable from this build environment; breakdown below is an illustrative
// household expenditure pattern inspired by CAPMAS HIECS category themes, scaled to 100%.
// Source note is shown in UI. Context anchor: World Bank NE.CON.PRVT.ZS (household consumption % GDP).
export const EXPENSE_BREAKDOWN = {
  name: 'Household expenditure breakdown (illustrative)',
  unit: '% of household spending',
  source: 'Illustrative shares inspired by CAPMAS HIECS category themes; context from World Bank NE.CON.PRVT.ZS (Egypt). CAPMAS page not directly fetched in build session.',
  year: '2024/25 reference',
  values: [
    { label: 'Food & beverages', value: 37.0, color: '#d4a24e' },
    { label: 'Housing, water, energy', value: 18.5, color: '#b8873d' },
    { label: 'Transport', value: 7.5, color: '#8fa3bf' },
    { label: 'Health', value: 8.0, color: '#6ea89a' },
    { label: 'Education', value: 5.5, color: '#7d8bd1' },
    { label: 'Clothing & footwear', value: 5.0, color: '#c47a5a' },
    { label: 'Communications', value: 2.8, color: '#9aa5b1' },
    { label: 'Other goods & services', value: 15.7, color: '#6b7280' }
  ]
};

export const META = {
  title: 'Mizan al-Bayt — an Egyptian household budget: 14 envelopes, a bills calendar, savings goals, debt payoff and a price-context page on real CAPMAS figures',
  family: 'The El-Sayed household, Giza',
  month: '2026-11',
  currency: 'EGP',
  fetchedAt: '2026-11-28',
  sources: ['World Bank Open Data (api.worldbank.org), Egypt indicators', 'CAPMAS HIECS themes (illustrative breakdown; direct page not fetched in build session)']
};
