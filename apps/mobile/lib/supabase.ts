import type { Database } from '@minglevipe/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key)
  throw new Error('Supabase ayarları eksik: apps/mobile/.env.example dosyasına bak');

export const supabaseUrl = url;
export const supabaseKey = key;

export const supabase = createClient<Database>(url, key, {
  auth: {
    storage: AsyncStorage,
    flowType: 'pkce',
    // Tarayıcıda Google'dan dönen kod adrestedir; telefonda social-login.ts okur.
    detectSessionInUrl: Platform.OS === 'web',
  },
});

// Telefonda uygulama arka plandayken oturum yenilemeyi durdur.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}
