export function maskLarge(s, max) {
  if (typeof s !== 'string') s = String(s ?? '');
  return s.length > max ? s.slice(0, max) : s;
}
