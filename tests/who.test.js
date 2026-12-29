import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarise } from '../api/_who.js';

const csv = `\uFEFFDate_reported,Country_code,Country,WHO_region,New_cases,Cumulative_cases,New_deaths,Cumulative_deaths
2026-12-06,IN,India,SEAR,10,100,1,5
2026-12-13,IN,India,SEAR,20,120,,5
2026-12-06,BQ,"Bonaire, Sint Eustatius and Saba",AMR,3,30,0,2
2026-12-13,BQ,"Bonaire, Sint Eustatius and Saba",AMR,,30,,2
2026-12-13,XXL,International commercial vessel,OTHER,,29,,0
`;

test('adds up totals and the weekly series', () => {
  const s = summarise(csv);
  assert.equal(s.week, '2026-12-13');
  assert.deepEqual(s.totals, { cases: 179, deaths: 7, newCases: 20, newDeaths: 0, reporting: 1 });
  assert.deepEqual(s.weeks, [
    { date: '2026-12-06', cases: 13, deaths: 1 },
    { date: '2026-12-13', cases: 20, deaths: 0 },
  ]);
});

test('lists countries by name, keeping "not reported" apart from zero', () => {
  const { countries } = summarise(csv);
  assert.deepEqual(countries, [
    { code: 'BQ', name: 'Bonaire, Sint Eustatius and Saba', cases: 30, deaths: 2, newCases: null, newDeaths: null },
    { code: 'IN', name: 'India', cases: 120, deaths: 5, newCases: 20, newDeaths: null },
  ]);
});

test('rejects a file that is not the expected CSV', () => {
  assert.throws(() => summarise('<html>nope</html>'), /unexpected/i);
});
