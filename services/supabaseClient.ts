import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zegpbpcatolpqfwvbnar.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InplZ3BicGNhdG9scHFmd3ZibmFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNDgxNDIsImV4cCI6MjA3NDYyNDE0Mn0.WObC1Df6iQulRhwL-r8yf_5toEsUGVd8KtsiYWCYt9E';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase URL and Anon Key must be provided.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);