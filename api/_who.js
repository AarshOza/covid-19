// Turns WHO's weekly global CSV into what the page shows. The leading _ keeps Vercel from serving this file.
export const WHO_CSV = 'https://srhdpeuwpubsa.blob.core.windows.net/whdh/COVID/WHO-COVID-19-global-data.csv';

const fields = (line) => [...line.matchAll(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"'));
const number = (text) => (text === '' ? null : Number(text));

export function summarise(csv) {
  const [header, ...lines] = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  if (!header.startsWith('Date_reported,Country_code,Country,')) throw new Error('Unexpected file from WHO');

  const weeks = new Map();
  const latest = new Map();
  for (const line of lines) {
    const [date, code, name, , newCases, cases, newDeaths, deaths] = fields(line);
    const week = weeks.get(date) ?? { date, cases: 0, deaths: 0 };
    week.cases += number(newCases) ?? 0;
    week.deaths += number(newDeaths) ?? 0;
    weeks.set(date, week);
    if (!latest.has(code) || date > latest.get(code).date) {
      latest.set(code, { date, code, name, cases: number(cases) ?? 0, deaths: number(deaths) ?? 0, newCases: number(newCases), newDeaths: number(newDeaths) });
    }
  }

  const series = [...weeks.values()].sort((a, b) => a.date.localeCompare(b.date));
  const week = series.at(-1);
  const all = [...latest.values()];
  const sum = (key) => all.reduce((total, c) => total + c[key], 0);

  return {
    week: week.date,
    totals: {
      cases: sum('cases'),
      deaths: sum('deaths'),
      newCases: week.cases,
      newDeaths: week.deaths,
      reporting: all.filter((c) => c.date === week.date && c.newCases !== null).length,
    },
    weeks: series,
    // Two-letter codes only: WHO also lists things like a cruise ship, which count in the totals.
    countries: all
      .filter((c) => c.code.length === 2)
      .map(({ date, ...c }) => (date === week.date ? c : { ...c, newCases: null, newDeaths: null }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}
