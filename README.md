[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/lindaayu1200/egypt-in-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/lindaayu1200/egypt-in-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# Mizan al-Bayt (ميزان البيت)

Mizan al-Bayt is a practical household budgeting site designed around an Egyptian family in Giza. It uses Egyptian pounds, starts with realistic sample figures, works well on a phone, and keeps the experience focused on the decisions a household makes each month.

## What is included

- **Envelopes:** Divide income among 14 spending categories for needs, wants, and savings. The built-in 50/30/20 split gives the household a quick starting allocation that can then be adjusted.
- **Transactions:** Record income and expenses in a ledger and see how each entry affects the selected envelope.
- **Bills calendar:** Keep recurring bills visible by due date so upcoming obligations are easier to plan for.
- **Savings goals:** Track named targets, contributions, and progress toward purchases or financial reserves.
- **Debt payoff:** Compare snowball and avalanche repayment plans and follow the projected path to clearing balances.
- **Reports:** Review the month’s income, spending, envelope usage, and trends in one place.
- **Prices in Egypt:** Put the household budget in context with charts for Egyptian inflation, the consumer price index, GDP per person, unemployment, poverty, inequality, population, and household consumption. Each series includes its source and year.

The application is made from static files and does not make network requests while it runs. Changes are saved in the browser’s `localStorage`, so the budget remains available between visits on the same device.

## Run locally

```sh
node serve.ts
```

Open [http://localhost:8080](http://localhost:8080) after the server starts. The site lives in `app/`, so any static HTTP server that serves that directory can also be used.
