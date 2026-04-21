import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const envPath = join(__dirname, '../../.env');

console.log(`[Deep Debug] Attempting to load .env from: ${envPath}`);
if (fs.existsSync(envPath)) {
  console.log(`[Deep Debug] .env file FOUND. Size: ${fs.statSync(envPath).size} bytes`);
  dotenv.config({ path: envPath });
} else {
  console.warn(`[Deep Debug] .env file NOT FOUND at ${envPath}`);
}

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('[Deep Debug] CRITICAL: Environment variables missing after load attempt!');
  console.log('[Deep Debug] Available keys:', Object.keys(process.env).filter(k => k.startsWith('SUPABASE')));
} else {
  console.log(`[Deep Debug] Supabase URL: ${supabaseUrl}`);
  console.log(`[Deep Debug] Service Key starts with: ${supabaseServiceRoleKey.substring(0, 10)}...`);
  
  if (supabaseServiceRoleKey.startsWith('sb_publishable')) {
    console.error('[Deep Debug] 🔥 WARNING: You are accidentally using a PUBLISHABLE key as the service role key!');
  }
}

// Using SERVICE_ROLE_KEY for the backend to allow trusted operations
export const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);
