import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sjauqbmclvjizdcjqfjq.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqYXVxYm1jbHZqaXpkY2pxZmpxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2MTA2MjQsImV4cCI6MjA5MzE4NjYyNH0.lfk-elJQ-iNDKulOaWMWs_dumEITRPfU5V3G7cIUg_4';
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  const email = `test_${Date.now()}@theboringpeople.in`;
  const password = 'password123';
  console.log('Signing up', email);
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        role: 'mentor',
        display_name: 'Test Mentor',
      }
    }
  });

  if (error) {
    console.error('Signup error', error);
    return;
  }
  
  console.log('Auth user ID:', data.user.id);
  
  // wait 1 sec for trigger
  await new Promise(r => setTimeout(r, 1000));
  
  console.log('Fetching public.users');
  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('*')
    .eq('id', data.user.id)
    .single();
    
  if (profileError) {
    console.error('Profile error:', profileError);
  } else {
    console.log('Profile found:', profile);
  }
}
test();
