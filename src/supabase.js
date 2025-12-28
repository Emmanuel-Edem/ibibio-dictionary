import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://sjsaboevbesxghhfqcsl.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqc2Fib2V2YmVzeGdoaGZxY3NsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY4MTQ3NjAsImV4cCI6MjA4MjM5MDc2MH0.Ff6-g1T1B_-W4CWx4UywYci6Aa4DcWIVnS9ld8Bw58k";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);
