import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const envContent = fs.readFileSync('.env', 'utf-8');
const env = {};
for (const line of envContent.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const idx = trimmed.indexOf('=');
    if (idx !== -1) {
      let val = trimmed.slice(idx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
      env[trimmed.slice(0, idx).trim()] = val;
    }
  }
}

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);
const testEmail = 'student.test.' + Date.now() + '@unn.edu.ng';
const testPass = 'Password123!';

async function test() {
  const res = await supabase.auth.signUp({
    email: testEmail,
    password: testPass,
    options: {
      data: { full_name: 'Test Student', role: 'student', phone: '+2348011112222' }
    }
  });

  console.log('SignUp result:', {
    user: res.data?.user?.id,
    session: !!res.data?.session,
    error: res.error?.message
  });

  if (res.data?.user?.id) {
    const { data: profile } = await supabase.from('users').select('*').eq('id', res.data.user.id).maybeSingle();
    console.log('Profile in public.users:', profile);
  }
}

test();
