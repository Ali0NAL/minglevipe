/** Giriş sonrası dönülecek adres. Yalnızca bilinen sayfalara izin verir; başka siteye yönlendirmez. */
export function nextPath(value: unknown): string {
  return typeof value === 'string' && /^\/(e\/[\w-]{32}|yeni|hesap-sil)$/.test(value)
    ? value
    : '/planlarim';
}

export function withNext(path: string, next: string): string {
  return next === '/planlarim' ? path : `${path}?next=${encodeURIComponent(next)}`;
}
