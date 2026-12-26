// Next.js bu değerleri derlemede yerine koyar; adlar tam yazılmalıdır.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export function supabaseEnv(): { url: string; key: string } {
  if (!url || !key) throw new Error('Supabase ayarları eksik: apps/web/.env.example dosyasına bak');
  return { url, key };
}
