import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function check() {
  console.log('🧐 Checking database state...');
  
  const { data: users, error: userError } = await supabase.auth.admin.listUsers();
  if (userError) console.error('Users error:', userError);
  else console.log('Auth Users:', users.users.map(u => ({ id: u.id, email: u.email })));

  const { data: profiles, error: profError } = await supabase.from('profiles').select('*');
  if (profError) console.error('Profiles error:', profError);
  else console.log('Profiles Table:', profiles);
}

check();
