import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://fmlaclkqqvuwsdcgggmm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtbGFjbGtxcXZ1d3NkY2dnZ21tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2ODI0MDgsImV4cCI6MjA5NjI1ODQwOH0.hKAro0esVb8tUrarbJxxSNMC5m2JA_jcriaXaH8ncZw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
