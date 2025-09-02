import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://pwkpxcvuxqrloyiyvfjj.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB3a3B4Y3Z1eHFybG95aXl2ZmpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY3NTQ1MzgsImV4cCI6MjA3MjMzMDUzOH0.tGbqmpojp-FiBzy5Nk78X2GUXWPCUwr_ExHn3Pm0lUQ";

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY,
    {
        auth: {
          persistSession: true,      // stores session in localStorage
          autoRefreshToken: true,    // refreshes access token automatically
        },
    }
);

export default supabase;