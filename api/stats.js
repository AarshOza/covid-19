// The browser cannot read WHO's file directly (no CORS header), so this fetches and caches it.
import { WHO_CSV, summarise } from './_who.js';

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const response = await fetch(WHO_CSV, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`WHO answered ${response.status}`);
    const body = JSON.stringify(summarise(await response.text()));
    // WHO updates weekly; a day of caching on Vercel is plenty.
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    res.end(body);
  } catch (error) {
    console.error(error);
    res.statusCode = 502;
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify({ error: 'Could not load data from WHO' }));
  }
}
