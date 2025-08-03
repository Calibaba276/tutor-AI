import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://hzcpzslabpberfvvfhol.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh6Y3B6c2xhYnBiZXJmdnZmaG9sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMxODAwODgsImV4cCI6MjA2ODc1NjA4OH0.A8cOGqkBGlDsBci97BEwrzmom1WfGwlshv2kre-up1g";

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

export default supabase;