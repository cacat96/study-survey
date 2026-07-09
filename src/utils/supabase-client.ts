import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pssikljmpnnsziumlijb.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBzc2lrbGptcG5uc3ppdW1saWpiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1NDgyMzYsImV4cCI6MjA5OTEyNDIzNn0.rSdwmGzo47Ci9t_HxkS9QNkZ3JxcmKx90wLcg-2gR3Y';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export function isSupabaseConfigured(): boolean {
  return !!supabaseUrl && !!supabaseAnonKey;
}