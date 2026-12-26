import type { Database } from '@minglevipe/api';
import { createBrowserClient } from '@supabase/ssr';
import { supabaseEnv } from './env';

export function browserClient() {
  const { url, key } = supabaseEnv();
  return createBrowserClient<Database>(url, key);
}
