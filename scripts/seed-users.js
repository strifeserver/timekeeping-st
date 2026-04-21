import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function seed() {
  console.log('🌱 Seeding test users...');

  const users = [
    {
      email: 'admin@example.com',
      password: 'password123',
      fullName: 'System Admin',
      role: 'admin'
    },
    {
      email: 'employee@example.com',
      password: 'password123',
      fullName: 'John Employee',
      role: 'employee'
    }
  ];

  for (const u of users) {
    console.log(`👤 Creating user: ${u.email}...`);
    
    // 1. Create the user in Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true,
      user_metadata: { full_name: u.fullName }
    });

    if (authError) {
      if (authError.message.includes('already registered')) {
        console.log(`ℹ️ User ${u.email} already exists.`);
        // Continue to role update just in case
      } else {
        console.error(`❌ Error creating ${u.email}:`, authError.message);
        continue;
      }
    }

    const userId = authData?.user?.id || (await supabase.from('profiles').select('id').eq('full_name', u.fullName).single()).data?.id;

    if (userId) {
      // 2. Update the role in profiles (trigger sets it to 'employee' by default)
      console.log(`⚙️ Setting role to ${u.role} for ${u.email}...`);
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ role: u.role, full_name: u.fullName })
        .eq('id', userId);

      if (profileError) {
        console.error(`❌ Error updating profile for ${u.email}:`, profileError.message);
      } else {
        console.log(`✅ Success for ${u.email}`);
      }
    }
  }

  console.log('🏁 Seeding complete!');
}

seed();
