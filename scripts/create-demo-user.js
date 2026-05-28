const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://nrtaxbylosmdrcdxkfxk.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ydGF4Ynlsb3NtZHJjZHhrZnhrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4OTYwMjIsImV4cCI6MjA5NTQ3MjAyMn0.2oFhyyGVrUJcRYx5v2TZAaxN4vheB2-5bFK9L9MjisA'
);

async function createDemoUser() {
  const email = 'demo-user@test.com';
  const password = 'demo123456';

  console.log('Creating demo user...');

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: 'Demo User'
      }
    }
  });

  if (error) {
    if (error.message.includes('already') || error.message.includes('registered')) {
      console.log('✅ Demo user already exists!');
      console.log('');
      console.log('📧 Email: demo-user@test.com');
      console.log('🔑 Password: demo123456');
    } else {
      console.log('Error:', error.message);
    }
    return;
  }

  console.log('✅ Demo user created successfully!');
  console.log('');
  console.log('📧 Email: demo-user@test.com');
  console.log('🔑 Password: demo123456');
  console.log('');
  console.log('🌐 Go to http://localhost:3000/login to sign in');
}

createDemoUser();
