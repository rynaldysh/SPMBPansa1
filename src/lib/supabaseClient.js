import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://ldkybpknxwtmgttwezbl.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_TM3B4XBbktJS_oGPRYYIgQ_x64yMCfG';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
