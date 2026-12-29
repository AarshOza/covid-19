export const count = (n) => (n === null ? 'not reported' : n.toLocaleString('en-US'));

export const day = (iso, month = 'long') =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month, year: 'numeric', timeZone: 'UTC' });
