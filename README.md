# COVID-19 Dashboard

COVID-19 cases and deaths worldwide and by country, from the World Health Organization's weekly data. I first built it in 2020 while learning React.

**Live:** https://covid-19-sandbox.aarshoza.me

![Totals, weekly chart and country cards](docs/home.jpg)

<img src="docs/phone.jpg" alt="The page on a phone screen" width="260">

## The data

- Source: [WHO COVID-19 dashboard](https://data.who.int/dashboards/covid19), updated weekly.
- WHO's file cannot be read from a browser, so `api/stats.js` (a Vercel function) fetches it, adds it up and caches it for a day.
- Many countries now report little or nothing, and recent weeks are often revised. "Not reported" is shown apart from zero.
- WHO does not publish recovered, active or critical figures.

## Run

Needs Node 26 (LTS). With nvm, run `nvm install` in this folder.

```sh
npm install
npm start          # http://localhost:5173, with live WHO data
npm run build      # into dist/
npx playwright install chromium
npm test           # unit tests, then a real browser with made-up data
```

`SCREENSHOTS=1 npm test` refreshes the pictures in `docs/` from live data.

## Built with

[React](https://react.dev), [React Bootstrap](https://react-bootstrap.github.io), [Chart.js](https://www.chartjs.org), [flag-icons](https://flagicons.lipis.dev) and [Vite](https://vite.dev).

## Before

The 2020 design, captured in 2026 with [disease.sh](https://disease.sh) data standing in for the original sources. **Its figures are not current**: the totals no longer update, and the chart's history ends in March 2023.

<img src="docs/before.jpg" alt="The 2020 design with Cases, Deaths and Recovered cards, a cumulative chart and country cards" width="600">

## Roadmap

What could come next is in [ROADMAP.md](ROADMAP.md).

## Changes in 2026

Modernized with [Claude Code](https://claude.com/claude-code). The original is in the git history.

- The page had stopped working: one data source moved and the other shut down. It now uses WHO data.
- "Recovered", "active" and "critical" are gone, "New cases" is added, and the chart shows each week instead of a running total.
- Create React App replaced by Vite; React 19, Bootstrap 5 and Chart.js 4.
- Loading and error states, a phone layout, and tests.
