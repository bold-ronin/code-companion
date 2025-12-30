import { createClient } from '@supabase/supabase-js';

// K AI Supabase client - uses your K AI project credentials
const SUPABASE_URL = 'https://lfflaoolaayslbkjwvjp.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxmZmxhb29sYWF5c2xia2p3dmpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY4NTQ0NTEsImV4cCI6MjA4MjQzMDQ1MX0.sb_publishable_8ts_IA0q4EB4uE72I4kDOw_aJCL9VYR';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
