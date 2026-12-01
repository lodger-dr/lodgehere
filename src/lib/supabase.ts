import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/database.types';

const rawUrl = import.meta.env.VITE_SUPABASE_URL || '';
const rawAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  '';

const clean = (val: unknown): string => {
  if (typeof val !== 'string') return '';
  return val.trim().replace(/^["']|["']$/g, '');
};

const supabaseUrl = clean(rawUrl);
const supabaseAnonKey = clean(rawAnonKey);

export const isSupabaseConfigured = (): boolean => {
  return (
    supabaseUrl.length > 0 &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('your-project') &&
    supabaseAnonKey.length > 0 &&
    !supabaseAnonKey.includes('your-anon-key')
  );
};

// Singleton Supabase client with PKCE + session persistence for Google OAuth & web app reloads
export const supabase = isSupabaseConfigured()
  ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        detectSessionInUrl: true,
        persistSession: true,
        autoRefreshToken: true,
        flowType: 'pkce'
      }
    })
  : createClient<Database>('https://placeholder-lodgehere.supabase.co', 'placeholder-anon-key');