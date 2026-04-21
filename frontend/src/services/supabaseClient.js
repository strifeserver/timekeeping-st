import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://tydlyhzvwclzyfsqheki.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_mksI9cveWBG4PBG3GuENKA_VjnHWM4K';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
