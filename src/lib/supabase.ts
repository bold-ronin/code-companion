import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://lfflaoolaayslbkjwvjp.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_8ts_IA0q4EB4uE72I4kDOw_aJCL9VYR';

// K AI Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
